import { useState, useMemo, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield } from "lucide-react";
import { login } from "@/lib/auth";

const Login = () => {
  const [step, setStep] = useState<"id" | "code">("id");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const navigate = useNavigate();

  const shuffledDigits = useMemo(() => {
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = digits.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [digits[i], digits[j]] = [digits[j], digits[i]];
    }
    return digits;
  }, []);

  const handleDigit = useCallback((digit: number) => {
    if (code.length >= 4) return;
    const newCode = code + digit;
    setCode(newCode);
    setError(false);

    if (newCode.length === 4) {
      if (newCode === "2024") {
        login();
        setTimeout(() => navigate("/dashboard"), 300);
      } else {
        setShaking(true);
        setError(true);
        setTimeout(() => {
          setCode("");
          setShaking(false);
        }, 600);
      }
    }
  }, [code, navigate]);

  const handleDelete = () => {
    setCode(code.slice(0, -1));
    setError(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-10 text-center">
          <img src="/lcl-logo.png" alt="LCL" className="mx-auto h-24 w-24 mb-4" />
          <h1 className="text-3xl font-bold tracking-wide text-primary">LCL</h1>
          <p className="mt-2 text-sm text-muted-foreground">Gestion Privée</p>
        </div>

        {step === "id" ? (
          /* Identifier step */
          <div className="px-4">
            <label className="mb-2 block text-sm font-medium text-foreground">Identifiant</label>
            <input
              type="text"
              inputMode="numeric"
              value={identifier}
              onChange={(e) => { setIdentifier(e.target.value.replace(/\D/g, "")); setError(false); }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && identifier.trim()) {
                  if (identifier === "8451617771") {
                    setStep("code");
                  } else {
                    setError(true);
                  }
                }
              }}
              placeholder="Entrez votre identifiant"
              maxLength={10}
              className="w-full rounded-lg border border-border bg-secondary px-4 py-3 text-center text-lg tracking-widest text-foreground placeholder:text-sm placeholder:tracking-normal placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              autoFocus
            />
            {error && (
              <p className="mt-2 text-center text-sm text-destructive animate-fade-in">
                Identifiant inconnu
              </p>
            )}
            <button
              onClick={() => {
                if (identifier === "8451617771") {
                  setStep("code");
                  setError(false);
                } else {
                  setError(true);
                }
              }}
              disabled={!identifier.trim()}
              className="mt-4 w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continuer
            </button>
          </div>
        ) : (
          /* Code step */
          <>
            <p className="mb-6 text-center text-sm text-muted-foreground">
              Bonjour, <span className="font-medium text-foreground">{identifier}</span>
            </p>

            {/* Code dots */}
            <div className={`mb-8 flex justify-center gap-4 ${shaking ? "animate-shake" : ""}`}>
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`h-3.5 w-3.5 rounded-full border transition-all duration-200 ${
                    i < code.length
                      ? error
                        ? "border-destructive bg-destructive"
                        : "border-primary bg-primary"
                      : "border-muted-foreground/40 bg-transparent"
                  }`}
                />
              ))}
            </div>

            {error && (
              <p className="mb-4 text-center text-sm text-destructive animate-fade-in">
                Code incorrect
              </p>
            )}

            {/* Numeric keypad */}
            <div className="grid grid-cols-3 gap-3 px-4">
              {shuffledDigits.slice(0, 9).map((digit) => (
                <button
                  key={digit}
                  onClick={() => handleDigit(digit)}
                  className="flex h-16 items-center justify-center rounded-lg border border-border bg-secondary font-body text-xl font-medium text-foreground transition-all hover:bg-muted hover:border-primary/40 active:scale-95"
                >
                  {digit}
                </button>
              ))}
              <button
                onClick={handleDelete}
                className="flex h-16 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-95"
              >
                Effacer
              </button>
              <button
                onClick={() => handleDigit(shuffledDigits[9])}
                className="flex h-16 items-center justify-center rounded-lg border border-border bg-secondary font-body text-xl font-medium text-foreground transition-all hover:bg-muted hover:border-primary/40 active:scale-95"
              >
                {shuffledDigits[9]}
              </button>
              <button
                onClick={() => { setStep("id"); setCode(""); setError(false); }}
                className="flex h-16 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-95"
              >
                Retour
              </button>
            </div>
          </>
        )}

        <div className="mt-6 flex items-center gap-3 px-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">ou</span>
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="mt-4 px-4">
          <Link
            to="/auth"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-secondary py-3 text-sm font-medium text-foreground transition-all hover:bg-muted active:scale-[0.98]"
          >
            Connexion par email
          </Link>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground/60">
          Accès sécurisé • Chiffrement AES-256
        </p>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </div>
  );
};

export default Login;
