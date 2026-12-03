import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calculator,
  Filter,
  Layers,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  createExpense,
  deleteExpense,
  filterExpensesByCategory,
  getExpenses,
  updateExpense,
} from "../api/expenses";
import DeleteExpenseModal from "../components/DeleteExpenseModal";
import ExpenseFormModal from "../components/ExpenseFormModal";
import ExpenseList from "../components/ExpenseList";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatCategoryLabel, formatINR } from "../utils/formatters";
import { fuzzySearchExpenses } from "../utils/fuzzySearch";

export default function Dashboard() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();

  const [expenses, setExpenses] = useState([]);
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [submittingModal, setSubmittingModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadExpenses = useCallback(
    async (category = "all") => {
      setLoadingExpenses(true);
      setError("");
      try {
        const data =
          category !== "all"
            ? await filterExpensesByCategory(category)
            : await getExpenses();
        setExpenses(Array.isArray(data) ? data : []);
      } catch (err) {
        const msg = err.message || "Could not load your expenses.";
        setError(msg);
        toast.error("Failed to load expenses", msg);
      } finally {
        setLoadingExpenses(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    loadExpenses("all");
  }, [loadExpenses]);

  const visibleExpenses = useMemo(
    () => fuzzySearchExpenses(expenses, searchQuery),
    [expenses, searchQuery]
  );

  const visibleTotal = useMemo(
    () => visibleExpenses.reduce((sum, exp) => sum + Number(exp.amount ?? 0), 0),
    [visibleExpenses]
  );

  async function handleCategoryChange(category) {
    setActiveCategory(category);
    await loadExpenses(category);
  }

  function handleClearSearch() {
    setSearchQuery("");
  }

  async function handleResetAll() {
    setSearchQuery("");
    if (activeCategory !== "all") {
      setActiveCategory("all");
      await loadExpenses("all");
    }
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
        toast.success(
          "Expense updated",
          `${payload.title} (${formatINR(payload.amount)}) saved.`
        );
      } else {
        await createExpense(payload);
        toast.success(
          "Expense added",
          `${payload.title} (${formatINR(payload.amount)}) recorded.`
        );
      }
      await Promise.all([loadExpenses(activeCategory), refreshProfile()]);
    } finally {
      setSubmittingModal(false);
    }
  }

  async function handleConfirmDelete(expenseId) {
    const target = expenseToDelete;
    setDeletingId(expenseId);
    setError("");
    try {
      await deleteExpense(expenseId);
      setExpenseToDelete(null);
      toast.success(
        "Expense deleted",
        target
          ? `${target.title} (${formatINR(target.amount)}) removed.`
          : "Transaction removed from your ledger."
      );
      await Promise.all([loadExpenses(activeCategory), refreshProfile()]);
    } catch (err) {
      const msg = err.message || "Could not delete expense.";
      setError(msg);
      toast.error("Delete failed", msg);
    } finally {
      setDeletingId(null);
    }
  }

  const totalAmount = Number(profile?.total_stats?.total_amount ?? 0);
  const totalCount = Number(profile?.total_stats?.no_of_expenses ?? 0);
  const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;
  const hasSearch = searchQuery.trim().length > 0;
  const hasFilter = activeCategory !== "all";
  const isFiltered = hasSearch || hasFilter;

  return (
    <>
      <main className="sg-page-enter mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#292524]">
              Expense Dashboard
            </h1>
            <p className="mt-1 text-xs text-[#6B625B] sm:text-sm">
              Manage your ledger, filter by category, and search transactions effortlessly.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="sg-btn-primary text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Add Expense</span>
          </button>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Lifetime Spend</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Wallet className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#292524]">
              {formatINR(totalAmount)}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">All recorded expenses</p>
          </div>

          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Total Transactions</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Receipt className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#292524]">
              {totalCount.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">
              {totalCount === 1
                ? "1 recorded entry"
                : `${totalCount.toLocaleString("en-IN")} recorded entries`}
            </p>
          </div>

          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">Average Expense</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Calculator className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#292524]">
              {formatINR(averageAmount)}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">Per recorded transaction</p>
          </div>

          <div className="sg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B625B]">
                {isFiltered ? "Matching View" : "Current View"}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
                <Layers className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-[#722F37]">
              {formatINR(visibleTotal)}
            </p>
            <p className="mt-1 text-xs text-[#6B625B]">
              Showing {visibleExpenses.length}{" "}
              {visibleExpenses.length === 1 ? "item" : "items"}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="sg-card p-4 lg:col-span-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label
                htmlFor="fuzzy-expense-search"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292524]"
              >
                <Search className="h-3.5 w-3.5 text-[#722F37]" strokeWidth={1.75} />
                <span>Search Expenses</span>
              </label>
              <span className="inline-flex items-center gap-1 rounded border border-[#E8DCC6] bg-[#FAF7F1] px-2 py-0.5 text-[10px] font-medium text-[#6B625B]">
                <Sparkles className="h-2.5 w-2.5 text-[#722F37]" strokeWidth={1.75} />
                Fuzzy match
              </span>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8177]"
                strokeWidth={1.75}
              />
              <input
                id="fuzzy-expense-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type title, notes, or amount (typos supported)..."
                aria-label="Fuzzy search expenses"
                className="sg-input pl-9 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B625B] hover:bg-[#FAF7F1] hover:text-[#292524]"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] text-[#6B625B]">
              <span>
                {hasSearch
                  ? `${visibleExpenses.length} ${
                      visibleExpenses.length === 1 ? "match" : "matches"
                    } in ${activeCategory === "all" ? "All categories" : formatCategoryLabel(activeCategory)}`
                  : "Searches instantly across loaded expenses"}
              </span>
              {hasSearch && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="font-semibold text-[#722F37] hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          </div>

          <div className="sg-card p-4 lg:col-span-7">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292524]">
                <Filter className="h-3.5 w-3.5 text-[#722F37]" strokeWidth={1.75} />
                <span>Filter by Category</span>
              </span>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="rounded border border-[#E3C6CA] bg-[#F7EEF0] px-2 py-0.5 font-semibold text-[#722F37]">
                  Active: {activeCategory === "all" ? "All" : formatCategoryLabel(activeCategory)}
                </span>
                {isFiltered && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="font-semibold text-[#722F37] hover:underline"
                  >
                    Reset all
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Category filters">
              <button
                type="button"
                aria-pressed={activeCategory === "all"}
                onClick={() => handleCategoryChange("all")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  activeCategory === "all"
                    ? "border border-[#722F37] bg-[#722F37] text-white shadow-xs"
                    : "border border-[#E8DCC6] bg-[#FAF7F1] text-[#57534E] hover:border-[#B7A89A] hover:text-[#292524]"
                }`}
              >
                All
              </button>
              {EXPENSE_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCategoryChange(category)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                      isSelected
                        ? "border border-[#722F37] bg-[#722F37] text-white shadow-xs"
                        : "border border-[#E8DCC6] bg-[#FAF7F1] text-[#57534E] hover:border-[#B7A89A] hover:text-[#292524]"
                    }`}
                  >
                    {formatCategoryLabel(category)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F5C2C7] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => loadExpenses(activeCategory)}
                className="inline-flex items-center gap-1 rounded border border-[#F5C2C7] bg-white px-2.5 py-1 font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={1.75} />
                Retry
              </button>
            </div>
          )}

          <ExpenseList
            expenses={visibleExpenses}
            loading={loadingExpenses}
            deletingId={deletingId}
            onEdit={openEditModal}
            onDelete={setExpenseToDelete}
            onCreate={!isFiltered ? openCreateModal : undefined}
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
