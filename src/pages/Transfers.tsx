import { useState } from "react";
import { Send, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IBAN_REGEX = /^[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}([\s]?[\dA-Z]{4}){2,7}([\s]?[\dA-Z]{1,4})?$/;

const Transfers = () => {
  const [form, setForm] = useState({ beneficiary: "", iban: "", amount: "", email: "", senderName: "", motif: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [ibanTouched, setIbanTouched] = useState(false);

  const emailError = emailTouched && form.email.length > 0 && !EMAIL_REGEX.test(form.email);
  const emailValid = EMAIL_REGEX.test(form.email);
  const ibanError = ibanTouched && form.iban.length > 0 && !IBAN_REGEX.test(form.iban.toUpperCase());
  const ibanValid = IBAN_REGEX.test(form.iban.toUpperCase());
  const formValid = !!form.beneficiary && ibanValid && !!form.amount && emailValid;

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValid) {
      toast.error("Veuillez remplir tous les champs avec des valeurs valides.");
      return;
    }

    setSending(true);

    try {
      const { error: insertError } = await supabase.from("transactions").insert({
        beneficiary: form.beneficiary,
        amount: Number(form.amount),
        type: "out",
        label: form.motif || `Virement - ${form.beneficiary}`,
        date: new Date().toISOString().split("T")[0],
      } as any);

      if (insertError) {
        console.error("Insert error:", insertError);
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
          console.error("Email error:", error);
          toast.warning("Transfert initié mais l'email de confirmation n'a pas pu être envoyé.");
        } else {
          toast.success("Transfert initié et email de confirmation envoyé.");
        }
      } else {
        toast.success("Demande de transfert envoyée.");
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Transfer error:", err);
      toast.error("Une erreur est survenue lors du transfert.");
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] animate-fade-in flex-col items-center justify-center text-center">
        <CheckCircle className="mb-4 h-16 w-16 text-green-400" />
        <h2 className="text-2xl font-bold text-foreground">Transfert initié</h2>
        <p className="mt-2 text-muted-foreground">
          {form.amount} € vers {form.beneficiary}
        </p>
        <button
          onClick={() => { setSubmitted(false); setForm({ beneficiary: "", iban: "", amount: "", email: "", senderName: "", motif: "" }); setEmailTouched(false); setIbanTouched(false); }}
          className="mt-6 rounded-lg border border-primary/30 bg-secondary px-6 py-2.5 text-sm font-medium text-primary transition-all hover:bg-primary/10"
        >
          Nouveau transfert
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <p className="text-sm text-muted-foreground">Virements</p>
        <h2 className="mt-1 text-3xl font-bold text-foreground">Transferts</h2>
      </div>

      <form onSubmit={handleSubmit} className="glass-card max-w-lg rounded-xl p-6 space-y-5">
        {[
          { label: "Bénéficiaire", field: "beneficiary", placeholder: "Nom complet", type: "text" },
          { label: "IBAN", field: "iban", placeholder: "FR76 XXXX XXXX XXXX XXXX", type: "text" },
          { label: "Montant (€)", field: "amount", placeholder: "0.00", type: "number" },
          { label: "Nom de l'expéditeur", field: "senderName", placeholder: "Nom de l'émetteur", type: "text" },
          { label: "Motif du virement", field: "motif", placeholder: "Ex : Remboursement, Salaire…", type: "text" },
          { label: "Adresse e-mail *", field: "email", placeholder: "email@exemple.com", type: "email" },
        ].map(({ label, field, placeholder, type }) => (
          <div key={field}>
            <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
            <input
              type={type}
              value={form[field as keyof typeof form]}
              onChange={(e) => update(field, e.target.value)}
              onBlur={() => { if (field === "email") setEmailTouched(true); if (field === "iban") setIbanTouched(true); }}
              placeholder={placeholder}
              className={`w-full rounded-lg border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 transition-all ${
                (field === "email" && emailError) || (field === "iban" && ibanError)
                  ? "border-destructive focus:border-destructive focus:ring-destructive/30"
                  : "border-border focus:border-primary/50 focus:ring-primary/30"
              }`}
            />
            {field === "email" && emailError && (
              <p className="mt-1 text-xs text-destructive animate-fade-in">
                Veuillez entrer une adresse e-mail valide.
              </p>
            )}
            {field === "iban" && ibanError && (
              <p className="mt-1 text-xs text-destructive animate-fade-in">
                Format d'IBAN invalide
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={sending || !formValid}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {sending ? "Envoi en cours…" : "Envoyer le transfert"}
        </button>
      </form>
    </div>
  );
};

export default Transfers;
