import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, Navigate } from "react-router-dom";
import { LayoutDashboard, ArrowRightLeft, FileText, LogOut } from "lucide-react";
import { isAuthenticated, logout } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import iciLogo from "@/assets/ici-logo.png";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { to: "/transfers", icon: ArrowRightLeft, label: "Transferts" },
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

  // Wait for supabase check
  if (supabaseUser === null && !sessionAuth) {
    return null;
  }

  // Not authenticated by either method
  if (!sessionAuth && !supabaseUser) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = async () => {
    logout();
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-border bg-sidebar p-6 md:flex">
        <div className="mb-10 flex items-center gap-3">
          <img src={iciLogo} alt="ICI" className="h-10 w-10 brightness-0 invert" />
          <div>
            <h1 className="text-xl font-bold tracking-wider text-sidebar-primary">ICI</h1>
            <p className="text-xs text-sidebar-foreground/70">Gestion Privée</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition-all hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </aside>

      {/* Mobile nav */}
        <div className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-border bg-card md:hidden">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-all ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="flex flex-1 flex-col items-center gap-1 py-3 text-xs text-muted-foreground transition-all"
          >
            <LogOut className="h-5 w-5" />
            Sortir
          </button>
        </div>

      {/* Content */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <div className="mx-auto max-w-5xl p-6 md:p-10">
          <Outlet />
        </div>
        <footer className="border-t border-border px-6 py-4 text-center text-xs text-muted-foreground">
          ICI – 18 rue de la République, 69002 Lyon
        </footer>
      </main>
    </div>
  );
};

export default AppLayout;
