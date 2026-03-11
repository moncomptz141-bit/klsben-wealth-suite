import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, Navigate } from "react-router-dom";
import { LayoutDashboard, ArrowRightLeft, FileText, LogOut, User } from "lucide-react";
import { isAuthenticated, logout } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { to: "/transfers", icon: ArrowRightLeft, label: "Virements" },
  { to: "/documents", icon: FileText, label: "Documents" },
];

const AppLayout = () => {
  const navigate = useNavigate();
  const [supabaseUser, setSupabaseUser] = useState<boolean | null>(null);
  const sessionAuth = isAuthenticated();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupabaseUser(!!session?.user);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseUser(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (supabaseUser === null && !sessionAuth) return null;
  if (!sessionAuth && !supabaseUser) return <Navigate to="/" replace />;

  const handleLogout = async () => {
    logout();
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-background">

      {/* ── Sidebar desktop ── */}
      <aside className="hidden md:flex w-64 flex-col" style={{ backgroundColor: "#002E7D" }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <img src="/lcl-logo.png" alt="LCL" className="h-9 w-9 rounded-md object-cover" />
          <div>
            <p className="text-base font-bold text-white tracking-wide leading-none">LCL</p>
            <p className="text-xs text-white/60 mt-0.5">Gestion Privée</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-0.5 px-3 py-4">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-white/15 text-[#FFD200]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? "text-[#FFD200]" : ""}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User / Logout */}
        <div className="border-t border-white/10 px-3 py-4 space-y-1">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
              <User className="h-4 w-4 text-white/80" />
            </div>
            <p className="text-xs text-white/60 truncate">Moretti Kammer Thomas</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-white/60 transition-all hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Mobile bottom nav ── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 flex border-t md:hidden"
        style={{ backgroundColor: "#002E7D", borderColor: "rgba(255,255,255,0.1)" }}
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-all ${
                isActive ? "text-[#FFD200]" : "text-white/60"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-1 flex-col items-center gap-1 py-3 text-xs text-white/60"
        >
          <LogOut className="h-5 w-5" />
          Sortir
        </button>
      </div>

      {/* ── Main content ── */}
      <div className="flex flex-1 flex-col min-w-0">

        {/* Top header bar */}
        <header className="hidden md:flex items-center justify-between border-b border-border bg-white px-8 py-4">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">Espace Client</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-foreground">Moretti Kammer Thomas</p>
              <p className="text-xs text-muted-foreground">Client Gestion Privée</p>
            </div>
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full font-bold text-sm"
              style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
            >
              MK
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto pb-20 md:pb-0">
          <div className="mx-auto max-w-5xl px-6 py-8 md:px-10 md:py-10">
            <Outlet />
          </div>
        </main>

        <footer className="hidden md:block border-t border-border bg-white px-8 py-3">
          <p className="text-xs text-muted-foreground text-center">
            LCL — 18 rue de la République, 69002 Lyon · <span className="font-medium">Banque partenaire de votre patrimoine</span>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AppLayout;
