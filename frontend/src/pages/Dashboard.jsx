import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus, Search, X } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  createExpense,
  deleteExpense,
  filterExpensesByCategory,
  getExpenses,
  searchExpenses,
  updateExpense,
} from "../api/expenses";
import DeleteExpenseModal from "../components/DeleteExpenseModal";
import ExpenseFormModal from "../components/ExpenseFormModal";
import ExpenseList from "../components/ExpenseList";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Dashboard() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();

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
      const msg = err.message || "Could not load your expenses.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingExpenses(false);
    }
  }, [toast]);

  useEffect(() => {
    loadExpenses({ search: "", category: "all" });
  }, [loadExpenses]);

  const visibleTotal = useMemo(
    () => expenses.reduce((sum, exp) => sum + Number(exp.amount ?? 0), 0),
    [expenses]
  );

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
        toast.success("Expense updated successfully.");
      } else {
        await createExpense(payload);
        toast.success("Expense added successfully.");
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
      toast.success("Expense deleted.");
      await Promise.all([
        loadExpenses({ search: activeSearch, category: activeCategory }),
        refreshProfile(),
      ]);
    } catch (err) {
      const msg = err.message || "Could not delete expense.";
      setError(msg);
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  }

  const totalAmount = Number(profile?.total_stats?.total_amount ?? 0);
  const totalCount = Number(profile?.total_stats?.no_of_expenses ?? 0);
  const isFiltered = Boolean(activeSearch) || activeCategory !== "all";

  return (
    <>
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Expenses</h1>
            <p className="mt-0.5 text-sm text-slate-400">
              Add, search, and organize your transactions in one place.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            >
              <span>View Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Add Expense</span>
            </button>
          </div>
        </div>

        <section className="grid grid-cols-1 divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 bg-slate-900/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-xs font-medium text-slate-400">
              {isFiltered ? "Filtered Total" : "Current View"}
            </span>
            <span className="text-sm font-bold tabular-nums text-white">
              {visibleTotal.toLocaleString()}{" "}
              <span className="font-normal text-slate-400">
                ({expenses.length} {expenses.length === 1 ? "item" : "items"})
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-xs font-medium text-slate-400">Lifetime Spend</span>
            <span className="text-sm font-bold tabular-nums text-emerald-400">
              {totalAmount.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-xs font-medium text-slate-400">Total Recorded</span>
            <span className="text-sm font-bold tabular-nums text-white">
              {totalCount.toLocaleString()} {totalCount === 1 ? "entry" : "entries"}
            </span>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4">
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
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
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-9 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCategoryChange("all")}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    activeCategory === "all" && !activeSearch
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:text-white"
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
                        : "border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {isFiltered && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange("all")}
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
                >
                  Reset filters
                </button>
              )}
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
