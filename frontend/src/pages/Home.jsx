import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Check,
  Filter,
  Landmark,
  Lock,
  Receipt,
  Search,
  UserCheck,
} from "lucide-react";
import { EXPENSE_CATEGORIES } from "../api/expenses";
import { useAuth } from "../context/AuthContext";
import { formatCategoryLabel, formatINR } from "../utils/formatters";

const FEATURES = [
  {
    icon: Receipt,
    title: "Structured Expense Ledger",
    description:
      "Log, edit, and review daily expenses in Indian Rupees with clear titles, notes, dates, and categories.",
  },
  {
    icon: BarChart3,
    title: "Category Spend Breakdown",
    description:
      "Track how spending is distributed across categories with live totals, entry counts, and clear percentage shares.",
  },
  {
    icon: Search,
    title: "Instant Keyword & Amount Search",
    description:
      "Locate any past transaction immediately by searching words in its title, description, or exact INR amount.",
  },
  {
    icon: Filter,
    title: "Focused Category Filtering",
    description:
      "Isolate a single spending category such as Food, Utilities, or Transport in one click, or inspect everything together.",
  },
  {
    icon: Lock,
    title: "Protected Personal Sessions",
    description:
      "Your ledger stays private behind your personal account with session protection handled automatically.",
  },
  {
    icon: UserCheck,
    title: "Dedicated Account Management",
    description:
      "Update your profile details, review lifetime summaries, and change your password anytime from your profile.",
  },
];

export default function Home() {
  const { isAuthenticated, loading, user } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF7F1] text-[#292524]">
      <header className="sticky top-0 z-30 border-b border-[#E8DCC6] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#722F37] text-white">
              <Landmark className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#292524]">
              SpendGrid
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            {!loading && isAuthenticated ? (
              <>
                <span className="hidden text-xs text-[#6B625B] sm:inline">
                  Signed in as <strong className="font-semibold text-[#292524]">{user?.name}</strong>
                </span>
                <Link to="/dashboard" className="sg-btn-primary text-xs sm:text-sm">
                  <span>Open Dashboard</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="sg-btn-secondary text-xs sm:text-sm">
                  Sign In
                </Link>
                <Link to="/register" className="sg-btn-primary text-xs sm:text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="sg-page-enter mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="rounded-lg border border-[#E8DCC6] bg-white p-8 shadow-xs sm:p-12">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#722F37]">
              Personal Expense Management
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#292524] sm:text-4xl">
              Disciplined expense tracking built for financial clarity.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#57534E]">
              Record everyday expenses in {formatINR(0).replace("0", "")} INR, filter across seven
              structured categories, search by keyword or exact amount, and review lifetime totals
              in a calm, distraction-free workspace.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {!loading && isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="sg-btn-primary px-5 py-2.5">
                    <span>Go to Dashboard</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                  <Link to="/profile" className="sg-btn-secondary px-5 py-2.5">
                    Profile &amp; Analytics
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="sg-btn-primary px-5 py-2.5">
                    <span>Create Account</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                  <Link to="/login" className="sg-btn-secondary px-5 py-2.5">
                    Sign In to Existing Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#292524]">Core Capabilities</h2>
            <p className="mt-0.5 text-sm text-[#6B625B]">
              Everything needed to record, audit, and organize personal expenses.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="sg-card p-6">
                  <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-sm font-semibold text-[#292524]">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-10 rounded-lg border border-[#E8DCC6] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-base font-semibold text-[#292524]">
                Seven Standardized Categories
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B625B]">
                Every transaction maps cleanly to one of seven categories so filters, summaries,
                and spending charts remain consistent.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {EXPENSE_CATEGORIES.map((category) => (
                <span
                  key={category}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E8DCC6] bg-[#FAF7F1] px-3 py-1.5 text-xs font-medium text-[#292524]"
                >
                  <Check className="h-3 w-3 text-[#722F37]" strokeWidth={2} />
                  {formatCategoryLabel(category)}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E8DCC6] bg-white py-6 text-center text-xs text-[#6B625B]">
        SpendGrid · Personal Finance Management
      </footer>
    </div>
  );
}
