import { useState, useMemo, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, CreditCard, KeyRound, AlertCircle, Loader2 } from "lucide-react";
import { login, authenticateLocalEmail, findLocalByClientId, type LocalAccount } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

// ── Tab type ──────────────────────────────────────────────────────────────
type Method = "email" | "pin";

// ── Numeric keypad ────────────────────────────────────────────────────────
function NumPad({
  onDigit,
  onDelete,
  onBack,
  error,
}: {
  onDigit: (d: number) => void;
  onDelete: () => void;
  onBack: () => void;
  error: boolean;
}) {
  const shuffled = useMemo(() => {
    const d = [0,1,2,3,4,5,6,7,8,9];
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  }, []);

  const btnClass = "flex h-14 items-center justify-center rounded-xl border-2 text-base font-semibold transition-all active:scale-95";

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {shuffled.slice(0, 9).map((d) => (
        <button key={d} onClick={() => onDigit(d)}
          className={`${btnClass} border-gray-200 bg-white text-gray-800 hover:border-primary/30 hover:bg-blue-50`}
          style={error ? { borderColor: "#FCA5A5", color: "#EF4444" } : {}}>
          {d}
        </button>
      ))}
      <button onClick={onBack}
        className={`${btnClass} border-gray-100 bg-gray-50 text-xs text-gray-500 hover:bg-gray-100`}>
        ← Retour
      </button>
      <button onClick={() => onDigit(shuffled[9])}
        className={`${btnClass} border-gray-200 bg-white text-gray-800 hover:border-primary/30 hover:bg-blue-50`}
        style={error ? { borderColor: "#FCA5A5", color: "#EF4444" } : {}}>
        {shuffled[9]}
      </button>
      <button onClick={onDelete}
        className={`${btnClass} border-gray-100 bg-gray-50 text-sm text-gray-500 hover:bg-gray-100`}>
        ⌫
      </button>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────

const Login = () => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<Method>("email");

  // ── Email method state ──
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [emailErr, setEmailErr] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  // ── PIN method state ──
  const [pinStep,       setPinStep]       = useState<"id" | "code">("id");
  const [clientId,      setClientId]      = useState("");
  const [matchedAccount, setMatchedAccount] = useState<LocalAccount | null>(null);
  const [code,          setCode]          = useState("");
  const [pinError,      setPinError]      = useState(false);
  const [pinShaking,    setPinShaking]    = useState(false);

  // ── Email login ──────────────────────────────────────────────────────────
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailErr("");
    setEmailLoading(true);

    try {
      const localAccount = authenticateLocalEmail(email, password);
      if (localAccount) {
        login(localAccount.id);
        navigate("/dashboard");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        if (error.message === "Invalid login credentials") {
          setEmailErr("Email ou mot de passe incorrect.");
        } else if (error.message === "Email not confirmed") {
          setEmailErr("Veuillez confirmer votre email avant de vous connecter.");
        } else {
          setEmailErr(error.message);
        }
      } else {
        // Also set sessionStorage flag for PIN-guard compatibility
        login();
        navigate("/dashboard");
      }
    } catch {
      setEmailErr("Une erreur est survenue. Réessayez.");
    } finally {
      setEmailLoading(false);
    }
  };

  // ── PIN login ────────────────────────────────────────────────────────────
  const handleDigit = useCallback((digit: number) => {
    if (code.length >= 4) return;
    const next = code + digit;
    setCode(next);
    setPinError(false);

    if (next.length === 4) {
      if (matchedAccount && next === matchedAccount.pin) {
        login(matchedAccount.id);
        setTimeout(() => navigate("/dashboard"), 300);
      } else {
        setPinShaking(true);
        setPinError(true);
        setTimeout(() => { setCode(""); setPinShaking(false); }, 600);
      }
    }
  }, [code, matchedAccount, navigate]);

  const handleDelete = () => { setCode((c) => c.slice(0, -1)); setPinError(false); };

  const handleClientIdConfirm = () => {
    const account = findLocalByClientId(clientId);
    if (account) {
      setMatchedAccount(account);
      setPinStep("code");
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  // ── Reset when switching tabs ────────────────────────────────────────────
  const switchMethod = (m: Method) => {
    setMethod(m);
    setEmailErr("");
    setPinError(false);
    setCode("");
    setClientId("");
    setMatchedAccount(null);
    setPinStep("id");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-yellow-50 p-4">
      <div className="w-full max-w-sm animate-fade-in">

        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/">
            <img src="/lcl-logo.png" alt="LCL" className="mx-auto h-16 w-16 rounded-2xl mb-4 shadow-md" />
          </Link>
          <h1 className="text-2xl font-extrabold" style={{ color: "#002E7D" }}>LCL Gestion Privée</h1>
          <p className="text-sm text-gray-500 mt-1">Connexion à votre espace client</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">

          {/* Tab bar */}
          <div className="flex border-b border-gray-100">
            {(["email", "pin"] as Method[]).map((m) => {
              const isActive = method === m;
              return (
                <button key={m} onClick={() => switchMethod(m)}
                  className="flex flex-1 items-center justify-center gap-2 py-4 text-sm font-semibold transition-all"
                  style={{
                    color: isActive ? "#002E7D" : "#9CA3AF",
                    borderBottom: isActive ? "2px solid #002E7D" : "2px solid transparent",
                    backgroundColor: isActive ? "#F0F4FF" : "white",
                  }}
                >
                  {m === "email"
                    ? <><Mail className="h-4 w-4" /> Connexion classique</>
                    : <><KeyRound className="h-4 w-4" /> Connexion rapide</>
                  }
                </button>
              );
            })}
          </div>

          <div className="p-6">

            {/* ── EMAIL METHOD ── */}
            {method === "email" && (
              <form onSubmit={handleEmailLogin} className="space-y-4 animate-fade-in">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
                    Email &amp; Mot de passe
                  </p>

                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Adresse email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailErr(""); }}
                      placeholder="votre@email.com"
                      required
                      autoComplete="email"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium text-gray-700">Mot de passe</label>
                    <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                      Oublié ?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setEmailErr(""); }}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
                    />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {emailErr && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-600 animate-fade-in">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" /> {emailErr}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={emailLoading || !email || !password}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                  style={!emailLoading && email && password
                    ? { backgroundColor: "#FFD200", color: "#002E7D" }
                    : { backgroundColor: "#F3F4F6", color: "#9CA3AF" }
                  }
                >
                  {emailLoading
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Connexion en cours…</>
                    : "Se connecter"
                  }
                </button>
              </form>
            )}

            {/* ── PIN METHOD ── */}
            {method === "pin" && (
              <div className="animate-fade-in">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
                  Identifiant client &amp; Code PIN
                </p>

                {pinStep === "id" ? (
                  /* Step 1: Client ID */
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Identifiant client
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          inputMode="numeric"
                          value={clientId}
                          onChange={(e) => { setClientId(e.target.value.replace(/\D/g, "")); setPinError(false); }}
                          onKeyDown={(e) => { if (e.key === "Enter" && clientId) handleClientIdConfirm(); }}
                          placeholder="Ex : 8451617771"
                          maxLength={12}
                          autoFocus
                          className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm text-center tracking-widest font-mono placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:ring-2 transition-all ${
                            pinError
                              ? "border-red-400 bg-red-50 focus:ring-red-100 text-red-600"
                              : "border-gray-200 bg-gray-50 text-gray-800 focus:border-primary focus:ring-primary/10"
                          }`}
                        />
                      </div>
                      {pinError && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500 animate-fade-in">
                          <AlertCircle className="h-3 w-3" /> Identifiant client inconnu
                        </p>
                      )}
                    </div>
                    <button
                      onClick={handleClientIdConfirm}
                      disabled={!clientId.trim()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
                      style={clientId.trim()
                        ? { backgroundColor: "#FFD200", color: "#002E7D" }
                        : { backgroundColor: "#F3F4F6", color: "#9CA3AF" }
                      }
                    >
                      Continuer
                    </button>
                  </div>
                ) : (
                  /* Step 2: PIN keypad */
                  <div>
                    <p className="mb-4 text-center text-sm text-gray-500">
                      Client <span className="font-semibold text-gray-800">{clientId}</span>
                    </p>

                    {/* PIN dots */}
                    <div className={`mb-5 flex justify-center gap-4 ${pinShaking ? "animate-shake" : ""}`}>
                      {[0,1,2,3].map((i) => (
                        <div key={i} className="h-3.5 w-3.5 rounded-full border-2 transition-all duration-200"
                          style={{
                            borderColor: i < code.length
                              ? (pinError ? "#EF4444" : "#002E7D")
                              : "#D1D5DB",
                            backgroundColor: i < code.length
                              ? (pinError ? "#EF4444" : "#002E7D")
                              : "transparent",
                          }}
                        />
                      ))}
                    </div>

                    {pinError && (
                      <p className="mb-3 flex items-center justify-center gap-1.5 text-sm text-red-500 animate-fade-in">
                        <AlertCircle className="h-4 w-4" /> Code PIN incorrect
                      </p>
                    )}

                    <NumPad
                      onDigit={handleDigit}
                      onDelete={handleDelete}
                      onBack={() => { setPinStep("id"); setCode(""); setPinError(false); }}
                      error={pinError}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer links */}
        <div className="mt-5 text-center space-y-2">
          <p className="text-sm text-gray-500">
            Pas encore client ?{" "}
            <Link to="/signup" className="font-semibold hover:underline" style={{ color: "#002E7D" }}>
              Créer un compte
            </Link>
          </p>
          <p className="text-xs text-gray-400">🔒 Connexion chiffrée · Conforme RGPD</p>
        </div>

        <style>{`
          @keyframes shake {
            0%,100% { transform: translateX(0); }
            20% { transform: translateX(-8px); }
            40% { transform: translateX(8px); }
            60% { transform: translateX(-6px); }
            80% { transform: translateX(6px); }
          }
          .animate-shake { animation: shake 0.4s ease-in-out; }
        `}</style>
      </div>
    </div>
  );
};

export default Login;
