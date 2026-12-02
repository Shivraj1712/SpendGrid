import { useCallback, useEffect, useMemo, useState } from "react";
import { Layers, Plus, Search, TrendingUp, Wallet, X } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  createExpense,
  deleteExpense,
  filterExpensesByCategory,
  getExpenses,
  searchExpenses,
  updateExpense,
} from "../api/expenses";
import CategoryChart from "../components/CategoryChart";
import DeleteExpenseModal from "../components/DeleteExpenseModal";
import ExpenseFormModal from "../components/ExpenseFormModal";
import ExpenseList from "../components/ExpenseList";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { profile, refreshProfile } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [submittingModal, setSubmittingModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadExpenses = useCallback(async ({ search = "", category = "all" } = {}) => {
    setLoadingExpenses(true);
    setError("");
    try {
      let data = [];
      if (search.trim() !== "") {
        data = await searchExpenses(search);
      } else if (category !== "all") {
        data = await filterExpensesByCategory(category);
      } else {
        data = await getExpenses();
      }
      setExpenses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load expenses.");
    } finally {
      setLoadingExpenses(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses({ search: "", category: "all" });
  }, [loadExpenses]);

  const topCategory = useMemo(() => {
    const stats = profile?.category_stats || [];
    if (stats.length === 0) return null;
    return [...stats].sort(
      (a, b) => Number(b.total_amount ?? b.amount ?? 0) - Number(a.total_amount ?? a.amount ?? 0)
    )[0];
  }, [profile]);

  async function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setActiveSearch("");
      setActiveCategory("all");
      await loadExpenses({ search: "", category: "all" });
      return;
    }
    setActiveSearch(trimmed);
    setActiveCategory("all");
    await loadExpenses({ search: trimmed, category: "all" });
  }

  async function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
    await loadExpenses({ search: "", category: activeCategory });
  }

  async function handleCategoryChange(category) {
    setSearchInput("");
    setActiveSearch("");
    setActiveCategory(category);
    await loadExpenses({ search: "", category });
  }

  function openCreateModal() {
    setEditingExpense(null);
    setModalOpen(true);
  }

  function openEditModal(expense) {
    setEditingExpense(expense);
    setModalOpen(true);
  }

  async function handleModalSubmit(payload) {
    setSubmittingModal(true);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.expense_id, payload);
      } else {
        await createExpense(payload);
      }
      await Promise.all([
        loadExpenses({ search: activeSearch, category: activeCategory }),
        refreshProfile(),
      ]);
    } finally {
      setSubmittingModal(false);
    }
  }

  async function handleConfirmDelete(expenseId) {
    setDeletingId(expenseId);
    setError("");
    try {
      await deleteExpense(expenseId);
      setExpenseToDelete(null);
      await Promise.all([
        loadExpenses({ search: activeSearch, category: activeCategory }),
        refreshProfile(),
      ]);
    } catch (err) {
      setError(err.message || "Failed to delete expense.");
    } finally {
      setDeletingId(null);
    }
  }

  const totalAmount = Number(profile?.total_stats?.total_amount ?? 0);
  const totalCount = Number(profile?.total_stats?.no_of_expenses ?? 0);

  return (
    <>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
            <p className="text-sm text-slate-400">
              Track your expenses, filter by category, and monitor spending trends.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Spend</span>
              <Wallet className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-white">
              {totalAmount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Lifetime tracked amount</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Expenses</span>
              <Layers className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-white">
              {totalCount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Recorded entries</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Top Category</span>
              <TrendingUp className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold capitalize text-white">
              {topCategory ? topCategory.category : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {topCategory
                ? `${Number(topCategory.total_amount ?? topCategory.amount ?? 0).toLocaleString()} spent`
                : "No expenses recorded yet"}
            </p>
          </div>
        </section>

        <section>
          <CategoryChart
            categoryStats={profile?.category_stats || []}
            totalAmount={totalAmount}
          />
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchInput(next);
                    if (next.trim() === "" && activeSearch !== "") {
                      setActiveSearch("");
                      loadExpenses({ search: "", category: activeCategory });
                    }
                  }}
                  placeholder="Search by title, description, or exact amount..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-9 text-sm text-white outline-none transition focus:border-emerald-500"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCategoryChange("all")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeCategory === "all" && !activeSearch
                    ? "bg-emerald-500 text-slate-950"
                    : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600"
                }`}
              >
                All
              </button>
              {EXPENSE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                    activeCategory === category && !activeSearch
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          <ExpenseList
            expenses={expenses}
            loading={loadingExpenses}
            deletingId={deletingId}
            onEdit={openEditModal}
            onDelete={setExpenseToDelete}
          />
        </section>
      </main>

      <ExpenseFormModal
        isOpen={modalOpen}
        initialExpense={editingExpense}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        submitting={submittingModal}
      />

      <DeleteExpenseModal
        expense={expenseToDelete}
        deleting={Boolean(deletingId)}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}

