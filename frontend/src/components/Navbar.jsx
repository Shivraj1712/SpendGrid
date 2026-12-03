import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Home as HomeIcon,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/profile", label: "Profile & Analytics", icon: UserIcon },
  { to: "/", label: "Product Overview", icon: HomeIcon, end: true },
];

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/profile": "Profile & Analytics",
};

function SidebarContent({ user, initial, onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-[#E8DCC6] px-5">
          <Link
            to="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-2.5 text-[#292524]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#722F37] text-white">
              <Landmark className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#292524]">
              SpendGrid
            </span>
          </Link>
        </div>

        <div className="px-3 py-4">
          <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8C8177]">
            Workspace
          </p>
          <nav aria-label="Primary" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                      isActive
                        ? "border-l-2 border-[#722F37] bg-[#F7EEF0] text-[#722F37]"
                        : "border-l-2 border-transparent text-[#57534E] hover:bg-[#FAF7F1] hover:text-[#292524]"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-[#E8DCC6] p-3">
        {user && (
          <Link
            to="/profile"
            onClick={onNavigate}
            className="mb-2 flex items-center gap-2.5 rounded-md border border-[#E8DCC6] bg-[#FAF7F1] px-3 py-2.5 hover:border-[#B7A89A]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#722F37] text-xs font-semibold text-white">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#292524]">{user.name}</p>
              <p className="truncate text-[11px] text-[#6B625B]">{user.email}</p>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-[#6B625B] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  async function handleLogout() {
    await logout();
    toast.info("You have been signed out.");
    navigate("/login", { replace: true });
  }

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";
  const currentTitle = PAGE_TITLES[location.pathname] || "Workspace";

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-[#E8DCC6] bg-white lg:block">
        <SidebarContent
          user={user}
          initial={initial}
          onNavigate={() => {}}
          onLogout={handleLogout}
        />
      </aside>

      <header className="sticky top-0 z-20 border-b border-[#E8DCC6] bg-white lg:pl-60">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md border border-[#E8DCC6] bg-[#FAF7F1] p-1.5 text-[#292524] hover:border-[#B7A89A] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              <Link to="/dashboard" className="font-medium text-[#6B625B] hover:text-[#292524]">
                SpendGrid
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#B7A89A]" strokeWidth={1.75} />
              <span className="font-semibold text-[#292524]">{currentTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded border border-[#E8DCC6] bg-[#FAF7F1] px-2 py-1 text-[11px] font-medium text-[#57534E] sm:inline-block">
              Currency: INR (₹)
            </span>

            {user && (
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-md border border-transparent px-1.5 py-1 hover:border-[#E8DCC6] hover:bg-[#FAF7F1] lg:hidden"
                aria-label="Open profile"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#722F37] text-xs font-semibold text-white">
                  {initial}
                </div>
              </Link>
            )}
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#292524]/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-[#E8DCC6] bg-white shadow-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3.5 rounded-md p-1.5 text-[#6B625B] hover:bg-[#FAF7F1] hover:text-[#292524]"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <SidebarContent
              user={user}
              initial={initial}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}
    </>
  );
}
