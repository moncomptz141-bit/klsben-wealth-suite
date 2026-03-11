import { useState } from "react";
import { Send, CheckCircle, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IBAN_REGEX  = /^[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}([\s]?[\dA-Z]{4}){2,7}([\s]?[\dA-Z]{1,4})?$/;

const fields = [
  { label: "Bénéficiaire",        field: "beneficiary", placeholder: "Nom complet du bénéficiaire", type: "text" },
  { label: "IBAN",                 field: "iban",        placeholder: "FR76 XXXX XXXX XXXX XXXX",   type: "text" },
  { label: "Montant (€)",          field: "amount",      placeholder: "0,00",                       type: "number" },
  { label: "Nom de l'expéditeur",  field: "senderName",  placeholder: "Nom de l'émetteur",          type: "text" },
  { label: "Motif du virement",    field: "motif",       placeholder: "Ex : Remboursement, Salaire…", type: "text" },
  { label: "Adresse e-mail *",     field: "email",       placeholder: "email@exemple.com",          type: "email" },
];

const Transfers = () => {
  const [form, setForm] = useState({
    beneficiary: "", iban: "", amount: "", email: "", senderName: "", motif: "",
  });
  const [submitted,    setSubmitted]    = useState(false);
  const [sending,      setSending]      = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [ibanTouched,  setIbanTouched]  = useState(false);

  const emailError = emailTouched && form.email.length > 0 && !EMAIL_REGEX.test(form.email);
  const emailValid = EMAIL_REGEX.test(form.email);
  const ibanError  = ibanTouched  && form.iban.length  > 0 && !IBAN_REGEX.test(form.iban.toUpperCase());
  const ibanValid  = IBAN_REGEX.test(form.iban.toUpperCase());
  const formValid  = !!form.beneficiary && ibanValid && !!form.amount && emailValid;

  const update = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValid) { toast.error("Veuillez remplir tous les champs correctement."); return; }
    setSending(true);
    try {
      const { error: insertError } = await supabase.from("transactions").insert({
        beneficiary: form.beneficiary,
        amount: Number(form.amount),
        type: "out",
        label: form.motif || `Virement — ${form.beneficiary}`,
        date: new Date().toISOString().split("T")[0],
      } as any);

      if (insertError) {
        toast.error("Erreur lors de l'enregistrement de la transaction.");
        return;
      }

      if (form.email) {
        const { error } = await supabase.functions.invoke("send-transfer-email", {
          body: {
            beneficiary: form.beneficiary,
            amount: form.amount,
            iban: form.iban,
            recipientEmail: form.email,
            senderName: form.senderName,
            motif: form.motif,
          },
        });
        if (error) {
          toast.warning("Transfert initié mais l'email de confirmation n'a pas pu être envoyé.");
        } else {
          toast.success("Transfert initié et email de confirmation envoyé.");
        }
      } else {
        toast.success("Demande de transfert envoyée.");
      }
      setSubmitted(true);
    } catch {
      toast.error("Une erreur est survenue lors du transfert.");
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({ beneficiary: "", iban: "", amount: "", email: "", senderName: "", motif: "" });
    setEmailTouched(false);
    setIbanTouched(false);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] animate-fade-in flex-col items-center justify-center text-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full mb-6"
          style={{ backgroundColor: "#F0FFF4" }}
        >
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Virement initié</h2>
        <p className="mt-2 text-muted-foreground">
          <span className="font-semibold">{form.amount} €</span> vers{" "}
          <span className="font-semibold">{form.beneficiary}</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Délai de traitement estimé : 24 à 72 heures ouvrées
        </p>
        <button
          onClick={resetForm}
          className="mt-8 flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all active:scale-[0.98]"
          style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
        >
          Nouveau virement <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">

      {/* Header */}
      <div>
        <p className="text-sm font-medium text-muted-foreground">Opérations</p>
        <h2 className="mt-0.5 text-2xl font-bold text-foreground">Effectuer un virement</h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        {/* Form */}
        <form onSubmit={handleSubmit} className="lcl-card p-6 space-y-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-foreground border-b border-border pb-3 mb-1">
            Informations du virement
          </h3>

          {fields.map(({ label, field, placeholder, type }) => {
            const hasError = (field === "email" && emailError) || (field === "iban" && ibanError);
            return (
              <div key={field}>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  {label}
                </label>
                <input
                  type={type}
                  value={form[field as keyof typeof form]}
                  onChange={(e) => update(field, e.target.value)}
                  onBlur={() => {
                    if (field === "email") setEmailTouched(true);
                    if (field === "iban")  setIbanTouched(true);
                  }}
                  placeholder={placeholder}
                  className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 transition-all ${
                    hasError
                      ? "border-red-400 focus:ring-red-100"
                      : "border-border focus:border-primary focus:ring-primary/10"
                  }`}
                />
                {field === "email" && emailError && (
                  <p className="mt-1 text-xs text-red-500">Adresse e-mail invalide.</p>
                )}
                {field === "iban" && ibanError && (
                  <p className="mt-1 text-xs text-red-500">Format d'IBAN invalide.</p>
                )}
              </div>
            );
          })}

          <div className="pt-2">
            <button
              type="submit"
              disabled={sending || !formValid}
              className="flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: formValid && !sending ? "#FFD200" : undefined,
                color: formValid && !sending ? "#002E7D" : undefined,
                background: !formValid || sending ? "#E5E7EB" : undefined,
              }}
            >
              {sending
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Envoi en cours…</>
                : <><Send className="h-4 w-4" /> Valider le virement</>
              }
            </button>
          </div>
        </form>

        {/* Info panel */}
        <div className="space-y-4">
          <div className="lcl-card p-5" style={{ borderLeft: "4px solid #002E7D" }}>
            <h4 className="text-sm font-semibold text-foreground mb-2">Délai de traitement</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Les virements SEPA sont traités sous <strong>24 à 72 heures ouvrées</strong>.
            </p>
          </div>
          <div className="lcl-card p-5" style={{ borderLeft: "4px solid #FFD200" }}>
            <h4 className="text-sm font-semibold text-foreground mb-2">Sécurité</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Un email de confirmation est envoyé automatiquement au bénéficiaire après validation.
            </p>
          </div>
          <div className="lcl-card p-5">
            <h4 className="text-sm font-semibold text-foreground mb-1">Plafond</h4>
            <p className="text-2xl font-bold" style={{ color: "#002E7D" }}>100 000 €</p>
            <p className="text-xs text-muted-foreground mt-1">par opération</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transfers;
