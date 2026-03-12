import { Link } from "react-router-dom";
import {
  ShieldCheck, ArrowRightLeft, HeadphonesIcon,
  ArrowRight, ChevronRight, Lock, Zap, Globe,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Sécurité avancée",
    text: "Protection des comptes et notifications en temps réel.",
    color: "#002E7D",
    bg: "#002E7D12",
  },
  {
    icon: ArrowRightLeft,
    title: "Gestion des transactions",
    text: "Suivez vos virements et votre historique facilement.",
    color: "#0062D6",
    bg: "#0062D612",
  },
  {
    icon: HeadphonesIcon,
    title: "Assistance intelligente",
    text: "Obtenez de l'aide rapidement grâce à l'assistant intégré.",
    color: "#b89800",
    bg: "#FFD20015",
  },
];

const stats = [
  { value: "160+", label: "Années d'expertise" },
  { value: "6M+",  label: "Clients en France" },
  { value: "99,9%", label: "Disponibilité" },
  { value: "24/7", label: "Assistance" },
];

const Landing = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <img src="/lcl-logo.png" alt="LCL" className="h-9 w-9 rounded-lg object-cover" />
            <div>
              <span className="text-base font-bold tracking-wide" style={{ color: "#002E7D" }}>LCL</span>
              <span className="ml-1.5 text-sm text-gray-400">Gestion Privée</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
            >
              Se connecter
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition-all active:scale-[0.97]"
              style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
            >
              Créer un compte <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden flex-1">

        {/* Background décoration */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "linear-gradient(150deg, #F0F4FF 0%, #ffffff 55%, #FFFBEA 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full opacity-[0.07]"
          style={{ backgroundColor: "#002E7D" }}
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full opacity-[0.06]"
          style={{ backgroundColor: "#FFD200" }}
        />

        <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28 lg:py-36">
          <div className="grid items-center gap-12 lg:grid-cols-2">

            {/* Left — copy */}
            <div className="max-w-lg">
              {/* Badge */}
              <div
                className="mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold"
                style={{ backgroundColor: "#FFD20020", color: "#b89800" }}
              >
                <Zap className="h-3 w-3" />
                Plateforme bancaire nouvelle génération
              </div>

              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-[3.25rem]">
                Gérez vos finances{" "}
                <span
                  className="relative inline-block"
                  style={{ color: "#002E7D" }}
                >
                  simplement
                  <span
                    className="absolute bottom-0 left-0 h-1 w-full rounded-full"
                    style={{ backgroundColor: "#FFD200", bottom: "-4px" }}
                  />
                </span>{" "}
                et en toute sécurité
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-gray-500">
                Une plateforme moderne pour gérer vos transactions, suivre votre activité
                et sécuriser votre compte.
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-lg shadow-yellow-200/50 transition-all hover:brightness-95 active:scale-[0.97]"
                  style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
                >
                  Créer un compte
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border-2 px-6 py-3.5 text-sm font-bold transition-all hover:bg-blue-50 active:scale-[0.97]"
                  style={{ borderColor: "#002E7D", color: "#002E7D" }}
                >
                  <Lock className="h-4 w-4" />
                  Se connecter
                </Link>
              </div>

              {/* Trust row */}
              <div className="mt-8 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {["A","B","C","D"].map((l, i) => (
                    <div
                      key={i}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white"
                      style={{ backgroundColor: ["#002E7D","#0062D6","#0047BA","#002E7D"][i] }}
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500">
                  <span className="font-semibold text-gray-700">+6 millions</span> de clients nous font confiance
                </p>
              </div>
            </div>

            {/* Right — mock UI card */}
            <div className="relative hidden lg:block">
              <div
                className="relative rounded-2xl p-6 shadow-2xl shadow-blue-900/10"
                style={{ background: "linear-gradient(135deg, #002E7D 0%, #003DA0 100%)", minHeight: 340 }}
              >
                {/* Fake header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-xs text-white/50">Patrimoine total</p>
                    <p className="text-2xl font-bold text-white mt-0.5">1 713 800 €</p>
                  </div>
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold"
                    style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
                  >
                    MK
                  </div>
                </div>

                {/* Fake chart bars */}
                <div className="flex items-end gap-2 mb-6 h-20">
                  {[55, 70, 60, 80, 65, 88, 75, 90, 78, 95, 82, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm"
                      style={{
                        height: `${h}%`,
                        backgroundColor: i === 11 ? "#FFD200" : "rgba(255,255,255,0.2)",
                      }}
                    />
                  ))}
                </div>

                {/* Fake accounts */}
                <div className="space-y-2">
                  {[
                    { name: "Compte Courant", val: "24 350 €" },
                    { name: "Livret A",        val: "22 950 €" },
                    { name: "PEA",             val: "1 666 500 €" },
                  ].map((a) => (
                    <div
                      key={a.name}
                      className="flex items-center justify-between rounded-xl px-4 py-2.5"
                      style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                    >
                      <span className="text-sm text-white/70">{a.name}</span>
                      <span className="text-sm font-semibold text-white">{a.val}</span>
                    </div>
                  ))}
                </div>

                {/* Glow badge */}
                <div
                  className="absolute -top-4 -right-4 flex items-center gap-1.5 rounded-full px-3.5 py-2 shadow-lg text-xs font-bold"
                  style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Sécurisé & chiffré
                </div>
              </div>

              {/* Floating badge */}
              <div
                className="absolute -bottom-5 -left-5 rounded-2xl px-5 py-3 shadow-xl bg-white border border-gray-100 flex items-center gap-3"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100">
                  <Zap className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Virement traité</p>
                  <p className="text-sm font-bold text-gray-800">+4 200 € reçus</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section
        className="border-y"
        style={{ backgroundColor: "#002E7D", borderColor: "#003DA0" }}
      >
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-extrabold text-white">{s.value}</p>
                <p className="mt-1 text-sm text-white/50">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center mb-12">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-3"
              style={{ color: "#b89800" }}
            >
              Fonctionnalités
            </p>
            <h2 className="text-3xl font-bold text-gray-900">
              Tout ce dont vous avez besoin
            </h2>
            <p className="mt-3 text-gray-500 max-w-md mx-auto">
              Des outils puissants pour gérer votre patrimoine en toute sérénité.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, text, color, bg }) => (
              <div
                key={title}
                className="group rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1"
              >
                <div
                  className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: bg }}
                >
                  <Icon className="h-6 w-6" style={{ color }} />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section
        className="relative overflow-hidden py-20"
        style={{ background: "linear-gradient(135deg, #002E7D 0%, #0047BA 100%)" }}
      >
        <div
          className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full opacity-10"
          style={{ backgroundColor: "#FFD200" }}
        />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <Globe className="mx-auto mb-4 h-10 w-10 text-white/40" />
          <h2 className="text-3xl font-bold text-white">
            Prêt à prendre le contrôle de vos finances ?
          </h2>
          <p className="mt-4 text-white/60 max-w-md mx-auto">
            Rejoignez des millions de clients LCL et accédez à votre espace de gestion privée dès aujourd'hui.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-lg transition-all hover:brightness-95 active:scale-[0.97]"
              style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
            >
              Créer mon espace <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-7 py-3.5 text-sm font-medium text-white transition-all hover:bg-white/10 active:scale-[0.97]"
            >
              Déjà client ? Se connecter
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-2.5">
              <img src="/lcl-logo.png" alt="LCL" className="h-7 w-7 rounded object-cover" />
              <span className="text-sm font-bold" style={{ color: "#002E7D" }}>LCL Gestion Privée</span>
            </div>
            <p className="text-xs text-gray-400 text-center">
              © 1863 Plateforme financière — Tous droits réservés
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <a href="#" className="hover:text-gray-600 transition-colors">Mentions légales</a>
              <a href="#" className="hover:text-gray-600 transition-colors">Confidentialité</a>
              <a href="#" className="hover:text-gray-600 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Landing;
