import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, User as UserIcon, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
    isActive
      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
      : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    toast.info("You have been signed out.");
    navigate("/login", { replace: true });
  }

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Wallet className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-white">SpendGrid</span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            <NavLink to="/dashboard" className={navLinkClass}>
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/profile" className={navLinkClass}>
              <UserIcon className="h-3.5 w-3.5" />
              <span>Profile</span>
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <Link
              to="/profile"
              className="hidden items-center gap-2.5 rounded-lg px-2 py-1 transition hover:bg-slate-900 sm:flex"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-emerald-300 ring-1 ring-slate-700">
                {initial}
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-medium text-slate-100">{user.name}</p>
                <p className="text-[11px] text-slate-400">{user.email}</p>
              </div>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
