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
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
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

      <main className="sg-page-enter mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="rounded-lg border border-[#E8DCC6] bg-white p-6 shadow-xs sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#722F37]">
                Personal Expense Management
              </p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#292524] sm:text-4xl">
                Disciplined expense tracking built for financial clarity.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
                Record everyday expenses in {formatINR(0).replace("0", "")} INR, filter across seven
                structured categories, search by keyword or exact amount, and review lifetime totals
                in a calm, distraction-free workspace.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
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

            <div className="lg:col-span-5">
              <div className="rounded-md border border-[#E8DCC6] bg-[#FAF7F1] p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-[#E8DCC6] pb-3">
                  <div>
                    <p className="text-xs font-semibold text-[#292524]">Workspace Snapshot</p>
                    <p className="text-[11px] text-[#6B625B]">Illustrative INR ledger view</p>
                  </div>
                  <span className="rounded border border-[#E8DCC6] bg-white px-2 py-0.5 text-[11px] font-medium text-[#722F37]">
                    INR (₹)
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-md border border-[#E8DCC6] bg-white px-3 py-2.5">
                    <p className="text-[11px] font-medium text-[#6B625B]">Sample Monthly Spend</p>
                    <p className="mt-1 text-base font-bold tabular-nums text-[#292524]">
                      {formatINR(18450)}
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E8DCC6] bg-white px-3 py-2.5">
                    <p className="text-[11px] font-medium text-[#6B625B]">Structured Categories</p>
                    <p className="mt-1 text-base font-bold tabular-nums text-[#292524]">
                      {EXPENSE_CATEGORIES.length} Standard
                    </p>
                  </div>
                </div>

                <div className="mt-3 divide-y divide-[#E8DCC6] overflow-hidden rounded-md border border-[#E8DCC6] bg-white">
                  {[
                    { title: "Grocery & Produce", category: "food", amount: 2450 },
                    { title: "Monthly Fiber Internet", category: "utilities", amount: 1199 },
                    { title: "Metro & Commute Pass", category: "transport", amount: 1600 },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#292524]">{item.title}</p>
                        <p className="text-[11px] text-[#6B625B]">
                          {formatCategoryLabel(item.category)}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-[#292524]">
                        {formatINR(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-[#292524]">Core Capabilities</h2>
            <p className="mt-0.5 text-sm text-[#6B625B]">
              Everything needed to record, audit, and organize personal expenses.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="sg-card flex h-full flex-col p-5">
                  <div className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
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

        <section className="mt-8 rounded-lg border border-[#E8DCC6] bg-white p-6 sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <h2 className="text-base font-semibold text-[#292524]">
                Seven Standardized Categories
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B625B]">
                Every transaction maps cleanly to one of seven categories so filters, summaries,
                and spending charts remain consistent.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-7 md:justify-end">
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
