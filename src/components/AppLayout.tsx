import { useEffect, useState, useCallback } from "react";
import { NavLink, Outlet, useNavigate, Navigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, ArrowRightLeft, FileText,
  LogOut, Menu, X, HeadphonesIcon, Bell,
} from "lucide-react";
import { isAuthenticated, logout, getCurrentAccount } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { to: "/dashboard",  icon: LayoutDashboard,  label: "Tableau de bord" },
  { to: "/transfers",  icon: ArrowRightLeft,   label: "Virements"       },
  { to: "/documents",  icon: FileText,          label: "Documents"       },
  { to: "/assistance", icon: HeadphonesIcon,    label: "Assistance"      },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard":  "Tableau de bord",
  "/transfers":  "Virements",
  "/documents":  "Documents",
  "/assistance": "Assistance",
};

const AppLayout = () => {
  const navigate   = useNavigate();
  const location   = useLocation();
  const [supabaseUser, setSupabaseUser] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const sessionAuth = isAuthenticated();
  const currentAccount = getCurrentAccount();

  const pageTitle = PAGE_TITLES[location.pathname] ?? "Espace Client";

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSupabaseUser(!!s?.user);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseUser(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Close sidebar on route change
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  // Close sidebar on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setSidebarOpen(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  const handleLogout = useCallback(async () => {
    setSidebarOpen(false);
    logout();
    await supabase.auth.signOut();
    navigate("/");
  }, [navigate]);

  if (supabaseUser === null && !sessionAuth) return null;
  if (!sessionAuth && !supabaseUser) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen flex-col bg-background">

      {/* ────────────────────────────────────────────────────────────────
          TOP HEADER BAR — full width, always visible
      ──────────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 flex items-center gap-4 border-b border-border bg-white px-4 py-3 md:px-6"
        style={{ minHeight: 60 }}
      >
        {/* Hamburger */}
        <button
          onClick={() => setSidebarOpen((o) => !o)}
          aria-label={sidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
          data-testid="button-hamburger"
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-muted"
          style={{ color: "#002E7D" }}
        >
          {sidebarOpen
            ? <X className="h-5 w-5" />
            : <Menu className="h-5 w-5" />}
        </button>

        {/* Logo + page title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/lcl-logo.png" alt="LCL" className="h-7 w-7 flex-shrink-0 rounded object-cover" />
          <div className="hidden sm:block">
            <span className="text-sm font-bold text-foreground tracking-wide" style={{ color: "#002E7D" }}>LCL</span>
            <span className="mx-1.5 text-muted-foreground/40 text-sm">|</span>
            <span className="text-sm text-muted-foreground">{pageTitle}</span>
          </div>
          <div className="sm:hidden">
            <span className="text-sm font-bold" style={{ color: "#002E7D" }}>LCL Gestion Privée</span>
          </div>
        </div>

        {/* Right: notifications + avatar */}
        <div className="ml-auto flex items-center gap-2">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
            style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
          >
            {currentAccount.initials}
          </div>
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-foreground leading-none">{currentAccount.shortName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Gestion Privée</p>
          </div>
        </div>
      </header>

      {/* ────────────────────────────────────────────────────────────────
          SIDEBAR DRAWER
      ──────────────────────────────────────────────────────────────── */}

      {/* Backdrop */}
      <div
        onClick={() => setSidebarOpen(false)}
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
        style={{
          opacity:    sidebarOpen ? 1 : 0,
          pointerEvents: sidebarOpen ? "auto" : "none",
          transition: "opacity 0.25s ease",
        }}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        role="navigation"
        aria-label="Menu principal"
        className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col shadow-2xl"
        style={{
          backgroundColor: "#002E7D",
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)",
          willChange: "transform",
        }}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img src="/lcl-logo.png" alt="LCL" className="h-10 w-10 rounded-lg object-cover" />
            <div>
              <p className="text-base font-bold text-white leading-tight">LCL</p>
              <p className="text-xs text-white/55">Gestion Privée</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* User badge */}
        <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl bg-white/8 px-4 py-3"
          style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
          <div
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold"
            style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
          >
            {currentAccount.initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{currentAccount.fullName}</p>
            <p className="text-xs text-white/50">
              {currentAccount.birthDate ? `Née le ${currentAccount.birthDate}` : "Client Gestion Privée"}
            </p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex flex-1 flex-col gap-1 px-3 pt-4">
          <p className="px-4 pb-1 text-xs font-semibold uppercase tracking-widest text-white/30">
            Navigation
          </p>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              data-testid={`nav-${label.toLowerCase().replace(/\s/g, "-")}`}
              className={({ isActive }) =>
                `group flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-white/15 text-[#FFD200]"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors"
                    style={isActive
                      ? { backgroundColor: "rgba(255,210,0,0.15)" }
                      : { backgroundColor: "rgba(255,255,255,0.07)" }
                    }
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "text-[#FFD200]" : "text-white/60 group-hover:text-white"}`} />
                  </span>
                  {label}
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#FFD200]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 px-3 py-4">
          <button
            onClick={handleLogout}
            data-testid="button-logout"
            className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium text-white/60 transition-all hover:bg-red-500/15 hover:text-red-300"
          >
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/7"
              style={{ backgroundColor: "rgba(255,255,255,0.07)" }}>
              <LogOut className="h-4 w-4" />
            </span>
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ────────────────────────────────────────────────────────────────
          MAIN CONTENT
      ──────────────────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-border bg-white px-6 py-3">
        <p className="text-xs text-muted-foreground text-center">
          LCL Gestion Privée — 18 rue de la République, 69002 Lyon
        </p>
      </footer>
    </div>
  );
};

export default AppLayout;
