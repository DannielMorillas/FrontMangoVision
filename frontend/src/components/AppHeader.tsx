import { LayoutDashboard, Leaf, LogOut, ScanSearch, History, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../hooks/AuthContext";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/diagnostico/nuevo", label: "Nuevo diagnóstico", icon: ScanSearch },
  { to: "/historial", label: "Historial", icon: History },
];

export function AppHeader() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <Link to="/dashboard" className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-text-primary hidden sm:inline">
            MangoVision
          </span>
        </Link>

        <nav className="flex items-center gap-1 flex-1 justify-center">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-50 text-primary"
                    : "text-text-muted hover:text-primary hover:bg-surface-alt"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
          {user.role === "admin" && (
            <Link
              to="/admin/usuarios"
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-primary-50 text-primary"
                  : "text-text-muted hover:text-primary hover:bg-surface-alt"
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="hidden md:inline">Usuarios</span>
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-text-muted hidden lg:inline">
            {user.first_name} {user.last_name} · {user.role}
          </span>
          <button
            data-testid="logout-button"
            onClick={() => void logout()}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-text-muted hover:text-red-500 hover:bg-red-50 transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
