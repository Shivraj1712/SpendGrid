import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, User as UserIcon, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
    isActive
      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-white">SpendGrid</span>
              <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-400">
                v2.0
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1.5">
            <NavLink to="/dashboard" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/profile" className={navLinkClass}>
              <UserIcon className="h-4 w-4" />
              <span>Profile</span>
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-100">{user.name}</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-rose-300 transition hover:border-rose-500/40 hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
