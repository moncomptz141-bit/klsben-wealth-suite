import { useState } from "react";
import { Send, CheckCircle } from "lucide-react";
import { toast } from "sonner";

const Transfers = () => {
  const [form, setForm] = useState({ beneficiary: "", iban: "", amount: "", email: "" });
  const [submitted, setSubmitted] = useState(false);

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.beneficiary || !form.iban || !form.amount) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setSubmitted(true);
    toast.success("Demande de transfert envoyée.");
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
          onClick={() => { setSubmitted(false); setForm({ beneficiary: "", iban: "", amount: "", email: "" }); }}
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
          { label: "Email de notification", field: "email", placeholder: "email@exemple.com", type: "email" },
        ].map(({ label, field, placeholder, type }) => (
          <div key={field}>
            <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
            <input
              type={type}
              value={form[field as keyof typeof form]}
              onChange={(e) => update(field, e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all"
            />
          </div>
        ))}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98]"
        >
          <Send className="h-4 w-4" />
          Envoyer le transfert
        </button>
      </form>
    </div>
  );
};

export default Transfers;
