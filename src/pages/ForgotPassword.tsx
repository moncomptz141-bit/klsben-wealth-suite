import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Mail } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (authError) {
      setError(authError.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm animate-fade-in text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Email envoyé</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Si un compte existe avec <span className="font-medium text-foreground">{email}</span>, vous recevrez un lien de réinitialisation.
          </p>
          <Link to="/auth" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-10 text-center">
          <img src="/lcl-logo.png" alt="LCL" className="mx-auto h-24 w-24 mb-4" />
          <h1 className="text-3xl font-bold tracking-wide text-primary">LCL</h1>
          <p className="mt-2 text-sm text-muted-foreground">Réinitialiser le mot de passe</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
                className="w-full rounded-lg border border-border bg-secondary pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
            </div>
          </div>

          {error && <p className="text-center text-sm text-destructive animate-fade-in">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Envoi..." : "Envoyer le lien"}
          </button>

          <p className="pt-2 text-center text-xs text-muted-foreground">
            <Link to="/auth" className="font-medium text-primary hover:underline">
              Retour à la connexion
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
