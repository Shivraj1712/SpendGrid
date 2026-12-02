import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Filter,
  Lock,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: Receipt,
    title: "Quick Expense Logging",
    description:
      "Add, update, or remove expenses in seconds with clear details for title, notes, category, and amount.",
  },
  {
    icon: BarChart3,
    title: "Visual Spending Breakdown",
    description:
      "See where your money goes at a glance with an interactive category chart, total spend, and expense counts.",
  },
  {
    icon: Search,
    title: "Instant Search",
    description:
      "Find any past expense right away by searching words in its title, description, or the exact amount.",
  },
  {
    icon: Filter,
    title: "One-Click Category Filters",
    description:
      "Focus on a single spending area like Food, Transport, or Utilities anytime, or view all expenses together.",
  },
  {
    icon: Lock,
    title: "Private Personal Ledger",
    description:
      "Your expense history stays tied to your own protected account so only you can view and manage your records.",
  },
  {
    icon: ShieldCheck,
    title: "Simple Account Controls",
    description:
      "Review your account details and update your name, email, or password whenever you need from your profile.",
  },
];

const CATEGORIES = [
  "Food",
  "Entertainment",
  "Utilities",
  "Transport",
  "Shopping",
  "Health",
  "Others",
];

export default function Home() {
  const { isAuthenticated, loading, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">SpendGrid</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {!loading && isAuthenticated ? (
              <>
                <span className="hidden text-xs text-slate-400 sm:inline">
                  Signed in as <strong className="text-slate-200">{user?.name}</strong>
                </span>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Personal Expense Tracker</span>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Clear, fast expense tracking without the spreadsheet clutter.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">
            SpendGrid helps you log daily expenses, filter across categories, search by keyword or
            exact amount, and understand where your money goes with real-time spending breakdowns.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!loading && isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 sm:w-auto"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 sm:w-auto"
                >
                  Account Settings
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 sm:w-auto"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 sm:w-auto"
                >
                  Sign In to Existing Account
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-slate-700"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-white">{feature.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </section>

        <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-lg font-semibold text-white">Seven Everyday Categories</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Every expense fits cleanly into one of seven categories so your monthly totals and
                charts stay organized.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <span
                  key={category}
                  className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-medium text-slate-200"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        SpendGrid · Personal Expense Tracker
      </footer>
    </div>
  );
}
