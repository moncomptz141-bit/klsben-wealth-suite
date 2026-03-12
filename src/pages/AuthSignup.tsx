import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User, Mail, Phone, Calendar, MapPin, Building2, Hash, Globe,
  Lock, Eye, EyeOff, Upload, CheckCircle2, ChevronRight, ChevronLeft,
  ShieldCheck, FileText, AlertCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

// ── Helpers ───────────────────────────────────────────────────────────────

function generateClientId(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `CL-${n}`;
}

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function passwordStrength(pw: string): { label: string; level: 0 | 1 | 2 | 3; color: string } {
  if (!pw) return { label: "", level: 0, color: "" };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw))   score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Faible",  level: 1, color: "#EF4444" };
  if (score === 2) return { label: "Moyen",   level: 2, color: "#F59E0B" };
  return              { label: "Fort",    level: 3, color: "#22C55E" };
}

const COUNTRIES = ["France","Belgique","Suisse","Luxembourg","Maroc","Tunisie","Algérie","Autre"];

// ── Step progress bar ─────────────────────────────────────────────────────

const STEPS = [
  "Informations personnelles",
  "Adresse",
  "Pièces justificatives",
  "Sécurité",
];

function StepBar({ current }: { current: number }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        {STEPS.map((label, i) => (
          <div key={i} className="flex flex-col items-center flex-1">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 mb-1"
              style={{
                backgroundColor: i < current ? "#22C55E" : i === current ? "#002E7D" : "#E5E7EB",
                color: i <= current ? "#fff" : "#9CA3AF",
              }}
            >
              {i < current ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            <p
              className="text-xs text-center hidden sm:block leading-tight"
              style={{ color: i === current ? "#002E7D" : "#9CA3AF", fontWeight: i === current ? 600 : 400 }}
            >
              {label}
            </p>
          </div>
        ))}
      </div>
      {/* progress line */}
      <div className="relative h-1.5 rounded-full bg-gray-100 mt-1">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
          style={{
            width: `${(current / (STEPS.length - 1)) * 100}%`,
            backgroundColor: "#002E7D",
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground text-right mt-1">
        Étape {current + 1} / {STEPS.length}
      </p>
    </div>
  );
}

// ── Input helper ──────────────────────────────────────────────────────────

function Field({
  label, icon: Icon, type = "text", value, onChange, placeholder, required, hint,
  suffix, error,
}: {
  label: string; icon?: any; type?: string; value: string;
  onChange: (v: string) => void; placeholder?: string; required?: boolean;
  hint?: string; suffix?: React.ReactNode; error?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className={`w-full rounded-xl border bg-white py-2.5 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 transition-all ${
            error
              ? "border-red-400 focus:ring-red-100 pl-10"
              : "border-gray-200 focus:border-primary focus:ring-primary/10"
          } ${Icon ? "pl-10" : "pl-4"} ${suffix ? "pr-10" : "pr-4"}`}
        />
        {suffix && <div className="absolute right-3 top-1/2 -translate-y-1/2">{suffix}</div>}
      </div>
      {hint  && !error && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
      {error && <p className="mt-1 flex items-center gap-1 text-xs text-red-500"><AlertCircle className="h-3 w-3" />{error}</p>}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────

const AuthSignup = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1
  const [nom,          setNom]          = useState("");
  const [dateNaiss,    setDateNaiss]    = useState("");
  const [email,        setEmail]        = useState("");
  const [telephone,    setTelephone]    = useState("");

  // Step 2
  const [adresse,      setAdresse]      = useState("");
  const [ville,        setVille]        = useState("");
  const [codePostal,   setCodePostal]   = useState("");
  const [pays,         setPays]         = useState("France");

  // Step 3 — documents
  const [docId,        setDocId]        = useState<File | null>(null);
  const [docJusti,     setDocJusti]     = useState<File | null>(null);
  const docIdRef   = useRef<HTMLInputElement>(null);
  const docJuRef   = useRef<HTMLInputElement>(null);

  // Step 4
  const [password,     setPassword]     = useState("");
  const [confirmPw,    setConfirmPw]    = useState("");
  const [showPw,       setShowPw]       = useState(false);
  const [showCPw,      setShowCPw]      = useState(false);
  const [pin,          setPin]          = useState("");
  const [cgv,          setCgv]          = useState(false);
  const [rgpd,         setRgpd]         = useState(false);

  const strength = passwordStrength(password);
  const pinError = pin.length > 0 && pin.length !== 4 && pin.length !== 6
    ? "Le PIN doit être 4 ou 6 chiffres" : "";

  // ── Validation per step ──
  const canNext = () => {
    if (step === 0) return nom && dateNaiss && email && telephone;
    if (step === 1) return adresse && ville && codePostal && pays;
    if (step === 2) return true; // documents optional
    if (step === 3) return (
      password.length >= 8 &&
      password === confirmPw &&
      (pin.length === 4 || pin.length === 6) &&
      cgv && rgpd
    );
    return false;
  };

  // ── Submit (step 4) ──
  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      // 1. Create Supabase auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: nom } },
      });

      if (authError) { setError(authError.message); setLoading(false); return; }

      const userId = authData?.user?.id;
      const clientId = generateClientId();

      // 2. Insert profile (works with session returned by signUp)
      if (userId) {
        await supabase.from("profiles" as any).insert({
          id: userId,
          nom,
          email,
          telephone,
          date_naissance: dateNaiss || null,
          adresse,
          ville,
          code_postal: codePostal,
          pays,
          code_pin: pin,
          identifiant_client: clientId,
          statut_compte: "en_attente",
          documents_upload: [
            docId    ? { type: "identite",   nom: docId.name   } : null,
            docJusti ? { type: "domicile",   nom: docJusti.name } : null,
          ].filter(Boolean),
        });
      }

      // 3. Generate + store OTP in localStorage
      const otp = generateOtp();
      const expiresAt = Date.now() + 2 * 60 * 1000;
      localStorage.setItem("otp_data", JSON.stringify({ code: otp, email, expiresAt, clientId, nom }));

      // 4. Also try to insert OTP in DB
      await supabase.from("otp_codes" as any).insert({
        email,
        code: otp,
        expires_at: new Date(expiresAt).toISOString(),
      }).then(() => null).catch(() => null);

      // 5. Send OTP email via edge function
      await supabase.functions.invoke("send-otp-email", {
        body: { email, code: otp, nom },
      });

      // 6. Navigate to verify
      navigate("/verify");
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  // ── Render ──
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-start justify-center p-4 py-10">
      <div className="w-full max-w-lg animate-fade-in">

        {/* Header */}
        <div className="mb-8 text-center">
          <Link to="/">
            <img src="/lcl-logo.png" alt="LCL" className="mx-auto h-14 w-14 rounded-xl mb-4 shadow-md" />
          </Link>
          <h1 className="text-2xl font-extrabold" style={{ color: "#002E7D" }}>Créer votre compte</h1>
          <p className="text-sm text-gray-500 mt-1">LCL Gestion Privée · Inscription sécurisée</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8">
          <StepBar current={step} />

          {/* ── Étape 1 : Informations personnelles ── */}
          {step === 0 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Informations personnelles</h2>
              <Field label="Nom complet"        icon={User}     value={nom}       onChange={setNom}       placeholder="Jean Dupont"           required />
              <Field label="Date de naissance"  icon={Calendar} value={dateNaiss} onChange={setDateNaiss} type="date"                          required />
              <Field label="Email"              icon={Mail}     value={email}     onChange={setEmail}     placeholder="votre@email.com" type="email" required />
              <Field label="Téléphone"          icon={Phone}    value={telephone} onChange={setTelephone} placeholder="+33 6 XX XX XX XX"      required />
            </div>
          )}

          {/* ── Étape 2 : Adresse ── */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Adresse postale</h2>
              <Field label="Adresse"       icon={MapPin}      value={adresse}    onChange={setAdresse}    placeholder="12 rue de la Paix"  required />
              <Field label="Ville"         icon={Building2}   value={ville}      onChange={setVille}      placeholder="Lyon"               required />
              <Field label="Code postal"   icon={Hash}        value={codePostal} onChange={setCodePostal} placeholder="69001"              required />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Pays <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={pays}
                    onChange={(e) => setPays(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
                  >
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ── Étape 3 : Documents ── */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Pièces justificatives</h2>
              <p className="text-sm text-gray-500">
                Téléchargez les documents requis pour valider votre identité. Formats acceptés : PDF, JPG, PNG.
              </p>

              {/* Doc identité */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Pièce d'identité <span className="text-xs text-gray-400">(carte nationale, passeport)</span></p>
                <input ref={docIdRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                  onChange={(e) => setDocId(e.target.files?.[0] || null)} />
                {docId ? (
                  <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-green-700">✓ Document téléchargé</p>
                      <p className="text-xs text-green-500 truncate">{docId.name}</p>
                    </div>
                    <button onClick={() => setDocId(null)} className="ml-auto text-xs text-gray-400 hover:text-red-500">Supprimer</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => docIdRef.current?.click()}
                    className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-gray-200 px-4 py-5 text-sm text-gray-400 hover:border-primary/40 hover:bg-blue-50/50 transition-all"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 flex-shrink-0">
                      <Upload className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-600">Cliquez pour télécharger</p>
                      <p className="text-xs text-gray-400">PDF, JPG, PNG · max 10 Mo</p>
                    </div>
                  </button>
                )}
              </div>

              {/* Doc domicile */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Justificatif de domicile <span className="text-xs text-gray-400">(facture -3 mois)</span></p>
                <input ref={docJuRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                  onChange={(e) => setDocJusti(e.target.files?.[0] || null)} />
                {docJusti ? (
                  <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-green-700">✓ Document téléchargé</p>
                      <p className="text-xs text-green-500 truncate">{docJusti.name}</p>
                    </div>
                    <button onClick={() => setDocJusti(null)} className="ml-auto text-xs text-gray-400 hover:text-red-500">Supprimer</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => docJuRef.current?.click()}
                    className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-gray-200 px-4 py-5 text-sm text-gray-400 hover:border-primary/40 hover:bg-blue-50/50 transition-all"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 flex-shrink-0">
                      <FileText className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-600">Cliquez pour télécharger</p>
                      <p className="text-xs text-gray-400">PDF, JPG, PNG · max 10 Mo</p>
                    </div>
                  </button>
                )}
              </div>

              <p className="text-xs text-gray-400 text-center">
                Cette étape est facultative. Vous pourrez compléter vos documents plus tard.
              </p>
            </div>
          )}

          {/* ── Étape 4 : Sécurité ── */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-base font-semibold text-gray-800 mb-1">Sécurité du compte</h2>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Mot de passe <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8 caractères minimum"
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/10 transition-all"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {/* Strength indicator */}
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1,2,3].map((l) => (
                        <div key={l} className="h-1.5 flex-1 rounded-full transition-all duration-300"
                          style={{ backgroundColor: strength.level >= l ? strength.color : "#E5E7EB" }} />
                      ))}
                    </div>
                    <p className="text-xs font-medium" style={{ color: strength.color }}>
                      Force : {strength.label}
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Confirmer le mot de passe <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showCPw ? "text" : "password"}
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Répétez le mot de passe"
                    className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-10 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 transition-all ${
                      confirmPw && confirmPw !== password
                        ? "border-red-400 focus:ring-red-100"
                        : "border-gray-200 focus:border-primary focus:ring-primary/10"
                    }`}
                  />
                  <button type="button" onClick={() => setShowCPw(!showCPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showCPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {confirmPw && confirmPw !== password && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" /> Les mots de passe ne correspondent pas
                  </p>
                )}
              </div>

              {/* PIN */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Code PIN <span className="text-red-500">*</span>
                  <span className="ml-1 text-xs font-normal text-gray-400">(4 ou 6 chiffres)</span>
                </label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="••••"
                    className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-4 text-sm tracking-[0.4em] placeholder:tracking-normal text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 transition-all ${
                      pinError
                        ? "border-red-400 focus:ring-red-100"
                        : "border-gray-200 focus:border-primary focus:ring-primary/10"
                    }`}
                  />
                </div>
                {pinError && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" /> {pinError}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-400">
                  Ce PIN sera utilisé pour la connexion rapide.
                </p>
              </div>

              {/* Legal */}
              <div className="space-y-2.5 pt-1">
                {[
                  { id: "cgv",  checked: cgv,  set: setCgv,  label: "J'accepte les conditions d'utilisation" },
                  { id: "rgpd", checked: rgpd, set: setRgpd, label: "J'accepte la politique de confidentialité" },
                ].map(({ id, checked, set, label }) => (
                  <label key={id} className="flex cursor-pointer items-start gap-3">
                    <div
                      className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border-2 transition-all"
                      style={{ borderColor: checked ? "#002E7D" : "#D1D5DB", backgroundColor: checked ? "#002E7D" : "transparent" }}
                      onClick={() => set(!checked)}
                    >
                      {checked && <CheckCircle2 className="h-3 w-3 text-white" />}
                    </div>
                    <span className="text-sm text-gray-600">{label}</span>
                  </label>
                ))}
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
                </div>
              )}
            </div>
          )}

          {/* ── Navigation buttons ── */}
          <div className="mt-6 flex gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition-all hover:bg-gray-50"
              >
                <ChevronLeft className="h-4 w-4" /> Retour
              </button>
            )}
            <button
              type="button"
              disabled={!canNext() || loading}
              onClick={() => step < 3 ? setStep((s) => s + 1) : handleSubmit()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
              style={canNext() && !loading
                ? { backgroundColor: "#FFD200", color: "#002E7D" }
                : { backgroundColor: "#F3F4F6", color: "#9CA3AF" }
              }
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Création du compte…
                </span>
              ) : step < 3 ? (
                <><span>Continuer</span><ChevronRight className="h-4 w-4" /></>
              ) : (
                <><ShieldCheck className="h-4 w-4" /><span>Créer mon compte</span></>
              )}
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-gray-500">
          Déjà client ?{" "}
          <Link to="/auth" className="font-semibold hover:underline" style={{ color: "#002E7D" }}>
            Se connecter
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-gray-400">
          🔒 Connexion chiffrée · Conforme RGPD
        </p>
      </div>
    </div>
  );
};

export default AuthSignup;
