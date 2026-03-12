import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, RotateCcw, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const OTP_EXPIRY_SECONDS = 120;

const Verify = () => {
  const navigate  = useNavigate();
  const [digits,  setDigits]  = useState(["","","","","",""]);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(OTP_EXPIRY_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const [resending, setResending] = useState(false);
  const [clientId, setClientId] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Load OTP data from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("otp_data");
    if (!raw) { navigate("/signup"); return; }
    try {
      const data = JSON.parse(raw);
      setUserEmail(data.email || "");
      setClientId(data.clientId || "");
      // Recalculate remaining time
      const remaining = Math.max(0, Math.floor((data.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) setCanResend(true);
    } catch {
      navigate("/signup");
    }
  }, [navigate]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2,"0")}:${String(s % 60).padStart(2,"0")}`;

  const fullCode = digits.join("");

  // Handle digit input
  const handleChange = (index: number, value: string) => {
    const v = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = v;
    setDigits(next);
    setError("");
    if (v && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < 5) inputRefs.current[index + 1]?.focus();
  };

  // Paste support
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g,"").slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  // Verify OTP
  const handleVerify = useCallback(async () => {
    if (fullCode.length !== 6) { setError("Entrez les 6 chiffres du code."); return; }
    setLoading(true);
    setError("");
    try {
      const raw = localStorage.getItem("otp_data");
      if (!raw) { setError("Session expirée. Veuillez recommencer."); setLoading(false); return; }
      const data = JSON.parse(raw);

      // Check expiry
      if (Date.now() > data.expiresAt) {
        setError("Ce code a expiré. Cliquez sur « Renvoyer le code ».");
        setLoading(false);
        return;
      }

      // Check code
      if (fullCode !== data.code) {
        setError("Code de vérification invalide.");
        setLoading(false);
        return;
      }

      // Mark OTP as used in DB (best effort)
      await supabase
        .from("otp_codes" as any)
        .update({ used: true })
        .eq("email", data.email)
        .eq("code", fullCode)
        .then(() => null)
        .catch(() => null);

      // Update profile status to 'actif'
      const { data: session } = await supabase.auth.getSession();
      if (session?.session?.user?.id) {
        await supabase
          .from("profiles" as any)
          .update({ statut_compte: "actif" })
          .eq("id", session.session.user.id)
          .then(() => null)
          .catch(() => null);
      }

      // Clear OTP from localStorage
      localStorage.removeItem("otp_data");
      setSuccess(true);

      // Redirect to dashboard after 2.5s
      setTimeout(() => navigate("/dashboard"), 2500);
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }, [fullCode, navigate]);

  // Auto-verify when all 6 digits are filled
  useEffect(() => {
    if (fullCode.length === 6 && !loading && !success) handleVerify();
  }, [fullCode]);

  // Resend OTP
  const handleResend = async () => {
    setResending(true);
    setError("");
    try {
      const raw = localStorage.getItem("otp_data");
      const prev = raw ? JSON.parse(raw) : {};
      const email = prev.email || userEmail;
      const nom   = prev.nom || "";

      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = Date.now() + 2 * 60 * 1000;
      localStorage.setItem("otp_data", JSON.stringify({ ...prev, code: otp, expiresAt }));

      await supabase.functions.invoke("send-otp-email", { body: { email, code: otp, nom } });
      await supabase.from("otp_codes" as any).insert({ email, code: otp, expires_at: new Date(expiresAt).toISOString() })
        .then(() => null).catch(() => null);

      setTimeLeft(OTP_EXPIRY_SECONDS);
      setCanResend(false);
      setDigits(["","","","","",""]);
      inputRefs.current[0]?.focus();
    } catch {
      setError("Impossible d'envoyer le code. Réessayez.");
    } finally {
      setResending(false);
    }
  };

  // ── Success screen ──
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm text-center animate-scale-in">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Compte créé avec succès</h2>
          <p className="mt-3 text-gray-500 leading-relaxed">
            Votre profil est en cours de vérification par nos équipes.
          </p>
          {clientId && (
            <div className="mt-4 rounded-xl bg-blue-50 border border-blue-100 px-5 py-4">
              <p className="text-xs text-blue-500 font-medium uppercase tracking-wide mb-1">Votre identifiant client</p>
              <p className="text-2xl font-black tracking-widest" style={{ color: "#002E7D" }}>{clientId}</p>
              <p className="text-xs text-gray-400 mt-1">Conservez cet identifiant pour vous connecter.</p>
            </div>
          )}
          <p className="mt-5 text-sm text-gray-400">Redirection vers votre tableau de bord…</p>
          <div className="mt-3 h-1 w-full rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ backgroundColor: "#002E7D", animation: "grow 2.5s linear forwards" }}
            />
          </div>
          <style>{`@keyframes grow { from { width: 0% } to { width: 100% } }`}</style>
        </div>
      </div>
    );
  }

  // ── Main verify screen ──
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-in">

        {/* Back link */}
        <Link to="/signup" className="mb-6 flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Retour
        </Link>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">

          {/* Icon */}
          <div className="text-center mb-6">
            <div
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
              style={{ backgroundColor: "#002E7D15" }}
            >
              <ShieldCheck className="h-8 w-8" style={{ color: "#002E7D" }} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Vérification de votre email</h1>
            <p className="mt-2 text-sm text-gray-500">
              Nous avons envoyé un code à 6 chiffres à
            </p>
            <p className="text-sm font-semibold" style={{ color: "#002E7D" }}>
              {userEmail || "votre adresse email"}
            </p>
          </div>

          {/* Timer */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div
              className={`rounded-full px-3 py-1 text-sm font-semibold tabular-nums ${
                timeLeft > 30 ? "bg-green-50 text-green-600" :
                timeLeft > 10 ? "bg-yellow-50 text-yellow-600" :
                "bg-red-50 text-red-500"
              }`}
            >
              ⏱ {formatTime(timeLeft)}
            </div>
            <span className="text-xs text-gray-400">avant expiration</span>
          </div>

          {/* OTP Input */}
          <div className="flex justify-center gap-2 mb-6" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`h-14 w-12 rounded-xl border-2 text-center text-xl font-bold transition-all focus:outline-none ${
                  error
                    ? "border-red-400 text-red-500 bg-red-50"
                    : d
                    ? "border-primary bg-blue-50 text-primary"
                    : "border-gray-200 bg-gray-50 text-gray-800 focus:border-primary focus:bg-white"
                }`}
                style={{ color: error ? undefined : d ? "#002E7D" : undefined }}
                autoFocus={i === 0}
              />
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 animate-fade-in">
              <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
            </div>
          )}

          {/* Verify button */}
          <button
            onClick={handleVerify}
            disabled={fullCode.length !== 6 || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
            style={fullCode.length === 6 && !loading
              ? { backgroundColor: "#FFD200", color: "#002E7D" }
              : { backgroundColor: "#F3F4F6", color: "#9CA3AF" }
            }
          >
            {loading ? (
              <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
            ) : (
              <><ShieldCheck className="h-4 w-4" /> Vérifier le code</>
            )}
          </button>

          {/* Resend */}
          <div className="mt-5 text-center">
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={resending}
                className="flex items-center gap-1.5 text-sm font-semibold mx-auto transition-colors hover:underline"
                style={{ color: "#002E7D" }}
              >
                <RotateCcw className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`} />
                {resending ? "Envoi en cours…" : "Renvoyer le code"}
              </button>
            ) : (
              <p className="text-xs text-gray-400">
                Pas reçu le code ? Attendez <span className="font-semibold">{formatTime(timeLeft)}</span> pour renvoyer.
              </p>
            )}
          </div>

        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          🔒 Code sécurisé · Valable 2 minutes uniquement
        </p>
      </div>
    </div>
  );
};

export default Verify;
