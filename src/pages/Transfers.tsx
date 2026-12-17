import { useState, useMemo } from "react";
import { Send, CheckCircle, Loader2, ArrowRight, Building2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { detectBank } from "@/lib/detectBank";
import { getCurrentAccount } from "@/lib/auth";
import { addLocalTransaction, getLocalDelta } from "@/lib/localTransactions";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IBAN_REGEX  = /^[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}([\s]?[\dA-Z]{4}){2,7}([\s]?[\dA-Z]{1,4})?$/;

const Transfers = () => {
  const currentAccount = getCurrentAccount();
  const [localDelta, setLocalDelta] = useState(() => getLocalDelta(currentAccount.id));
  const availableBalance = currentAccount.initialBalance + localDelta;

  const [form, setForm] = useState({
    beneficiary: "", iban: "", amount: "", email: "", senderName: currentAccount.fullName, motif: "",
  });
  const [submitted,    setSubmitted]    = useState(false);
  const [sending,      setSending]      = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [ibanTouched,  setIbanTouched]  = useState(false);

  const amountNum = Number(form.amount);
  const amountValid = !!form.amount && Number.isFinite(amountNum) && amountNum > 0 && amountNum <= availableBalance;
  const insufficientBalance = !!form.amount && Number.isFinite(amountNum) && amountNum > availableBalance;

  const emailError = emailTouched && form.email.length > 0 && !EMAIL_REGEX.test(form.email);
  const emailValid = EMAIL_REGEX.test(form.email);
  const ibanError  = ibanTouched  && form.iban.length  > 0 && !IBAN_REGEX.test(form.iban.toUpperCase());
  const ibanValid  = IBAN_REGEX.test(form.iban.toUpperCase());
  const formValid  = !!form.beneficiary && ibanValid && amountValid && emailValid;

  // Live bank detection
  const detectedBank = useMemo(() => detectBank(form.iban), [form.iban]);
  const showBankBadge = form.iban.replace(/\s/g, "").length >= 5;

  const update = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (insufficientBalance) {
      toast.error("Solde insuffisant pour effectuer ce virement.");
      return;
    }
    if (!formValid) { toast.error("Veuillez remplir tous les champs correctement."); return; }
    setSending(true);
    try {
      const todayIso = new Date().toISOString().split("T")[0];
      const txLabel = form.motif || `Virement — ${form.beneficiary}`;

      // 1. Débiter et enregistrer immédiatement en local (fonctionne même hors-ligne)
      addLocalTransaction(currentAccount.id, {
        date: todayIso,
        label: txLabel,
        beneficiary: form.beneficiary,
        amount: amountNum,
        type: "out",
        iban: form.iban,
      });
      setLocalDelta(getLocalDelta(currentAccount.id));

      // 2. Synchronisation optionnelle avec Supabase (sans bloquer le débit local)
      try {
        await supabase.from("transactions").insert({
          beneficiary: form.beneficiary,
          amount: amountNum,
          type: "out",
          label: txLabel,
          date: todayIso,
        } as any);
      } catch {
        // Ignorer en mode hors-ligne / local
      }

      // 3. Envoyer l'email de notification via Supabase Edge Function
      if (form.email) {
        try {
          const { error } = await supabase.functions.invoke("send-transfer-email", {
            body: {
              beneficiary:    form.beneficiary,
              amount:         form.amount,
              iban:           form.iban,
              recipientEmail: form.email,
              senderName:     form.senderName,
              motif:          form.motif,
            },
          });
          if (error) {
            toast.success("Virement effectué et débité de votre compte (email non envoyé en local).");
          } else {
            toast.success(`Virement débité · Email envoyé depuis ${detectedBank.senderEmail}`);
          }
        } catch {
          toast.success("Virement effectué et débité de votre compte.");
        }
      } else {
        toast.success("Virement effectué et débité de votre compte.");
      }

      setSubmitted(true);
    } catch {
      toast.error("Une erreur est survenue lors du virement.");
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({ beneficiary: "", iban: "", amount: "", email: "", senderName: currentAccount.fullName, motif: "" });
    setEmailTouched(false);
    setIbanTouched(false);
  };

  /* ── Success screen ── */
  if (submitted) {
    return (
      <div className="flex min-h-[60vh] animate-fade-in flex-col items-center justify-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full mb-6 bg-green-50">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Virement initié</h2>
        <p className="mt-2 text-muted-foreground">
          <span className="font-semibold">{form.amount} €</span> vers{" "}
          <span className="font-semibold">{form.beneficiary}</span>
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Building2 className="h-4 w-4" />
          <span>Banque détectée :</span>
          <span
            className="font-semibold px-2 py-0.5 rounded-full text-xs"
            style={{ backgroundColor: `${detectedBank.color}18`, color: detectedBank.color }}
          >
            {detectedBank.name}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Notification envoyée depuis <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{detectedBank.senderEmail}</code>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Délai de traitement : 24 à 72 heures ouvrées</p>
        <button
          onClick={resetForm}
          className="mt-8 flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-bold transition-all active:scale-[0.98]"
          style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
        >
          Nouveau virement <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div className="animate-fade-in space-y-8">

      {/* Header */}
      <div>
        <p className="text-sm font-medium text-muted-foreground">Opérations</p>
        <h2 className="mt-0.5 text-2xl font-bold text-foreground">Effectuer un virement</h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        {/* ── Main form ── */}
        <form onSubmit={handleSubmit} className="lcl-card p-6 space-y-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-foreground border-b border-border pb-3">
            Informations du virement
          </h3>

          {/* Bénéficiaire */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Bénéficiaire</label>
            <input
              type="text"
              value={form.beneficiary}
              onChange={(e) => update("beneficiary", e.target.value)}
              placeholder="Nom complet du bénéficiaire"
              className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
            />
          </div>

          {/* IBAN + bank badge */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">IBAN</label>
            <div className="relative">
              <input
                type="text"
                value={form.iban}
                onChange={(e) => update("iban", e.target.value.toUpperCase())}
                onBlur={() => setIbanTouched(true)}
                placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX"
                className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground/40 placeholder:font-sans focus:outline-none focus:ring-2 transition-all ${
                  ibanError
                    ? "border-red-400 focus:ring-red-100"
                    : "border-border focus:border-primary focus:ring-primary/10"
                }`}
              />
              {showBankBadge && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <span
                    className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: `${detectedBank.color}18`, color: detectedBank.color }}
                  >
                    <Building2 className="h-3 w-3" />
                    {detectedBank.name}
                  </span>
                </div>
              )}
            </div>
            {ibanError && (
              <p className="mt-1 text-xs text-red-500">Format d'IBAN invalide.</p>
            )}
            {showBankBadge && ibanValid && (
              <p className="mt-1 text-xs text-muted-foreground">
                Email de notification envoyé depuis :{" "}
                <code className="bg-muted px-1 py-0.5 rounded">{detectedBank.senderEmail}</code>
              </p>
            )}
          </div>

          {/* Montant */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-sm font-medium text-foreground">Montant (€)</label>
              <span className="text-xs text-muted-foreground">
                Solde disponible :{" "}
                <strong className="text-foreground">
                  {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(availableBalance)}
                </strong>
              </span>
            </div>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="0,00"
              min="0.01"
              step="0.01"
              className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 transition-all ${
                insufficientBalance
                  ? "border-red-400 focus:ring-red-100"
                  : "border-border focus:border-primary focus:ring-primary/10"
              }`}
            />
            {insufficientBalance && (
              <p className="mt-1 text-xs text-red-500">
                Le montant dépasse votre solde disponible.
              </p>
            )}
          </div>

          {/* Nom expéditeur */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Nom de l'expéditeur</label>
            <input
              type="text"
              value={form.senderName}
              onChange={(e) => update("senderName", e.target.value)}
              placeholder="Nom de l'émetteur"
              className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
            />
          </div>

          {/* Motif */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Motif du virement</label>
            <input
              type="text"
              value={form.motif}
              onChange={(e) => update("motif", e.target.value)}
              placeholder="Ex : Remboursement, Salaire…"
              className="w-full rounded-lg border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Adresse e-mail du bénéficiaire *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              onBlur={() => setEmailTouched(true)}
              placeholder="email@exemple.com"
              className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 transition-all ${
                emailError
                  ? "border-red-400 focus:ring-red-100"
                  : "border-border focus:border-primary focus:ring-primary/10"
              }`}
            />
            {emailError && (
              <p className="mt-1 text-xs text-red-500">Adresse e-mail invalide.</p>
            )}
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={sending || !formValid}
              className="flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
              style={formValid && !sending
                ? { backgroundColor: "#FFD200", color: "#002E7D" }
                : { backgroundColor: "#E5E7EB", color: "#9CA3AF" }
              }
            >
              {sending
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Envoi en cours…</>
                : <><Send className="h-4 w-4" /> Valider le virement</>
              }
            </button>
          </div>
        </form>

        {/* ── Info panels ── */}
        <div className="space-y-4">

          {/* Bank detected */}
          {showBankBadge && (
            <div
              className="lcl-card p-5 transition-all duration-300"
              style={{ borderLeft: `4px solid ${detectedBank.color}` }}
            >
              <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                <Building2 className="h-4 w-4" style={{ color: detectedBank.color }} />
                Banque détectée
              </h4>
              <p className="text-lg font-bold mt-2" style={{ color: detectedBank.color }}>
                {detectedBank.name}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Notification envoyée depuis :
              </p>
              <code className="text-xs bg-muted px-2 py-1 rounded mt-1 block">
                {detectedBank.senderEmail}
              </code>
            </div>
          )}

          <div className="lcl-card p-5" style={{ borderLeft: "4px solid #002E7D" }}>
            <h4 className="text-sm font-semibold text-foreground mb-2">Délai de traitement</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Les virements SEPA sont traités sous <strong>24 à 72 heures ouvrées</strong>.
            </p>
          </div>

          <div className="lcl-card p-5" style={{ borderLeft: "4px solid #FFD200" }}>
            <h4 className="text-sm font-semibold text-foreground mb-2">Notification automatique</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Le bénéficiaire reçoit un email de confirmation depuis l'adresse de sa banque.
            </p>
          </div>

          <div className="lcl-card p-5">
            <h4 className="text-sm font-semibold text-foreground mb-1">Plafond par opération</h4>
            <p className="text-2xl font-bold mt-1" style={{ color: "#002E7D" }}>100 000 €</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Transfers;
