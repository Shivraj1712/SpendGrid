import { Pencil, Receipt, Trash2 } from "lucide-react";

const BADGE_CLASSES = {
  food: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  entertainment: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  utilities: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  transport: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  shopping: "bg-pink-500/15 text-pink-300 border-pink-500/30",
  health: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  others: "bg-slate-500/15 text-slate-300 border-slate-500/30",
};

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ExpenseList({
  expenses = [],
  loading,
  deletingId,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
          />
        ))}
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-800 text-slate-400">
          <Receipt className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-white">No expenses found</h3>
        <p className="mt-1 max-w-sm text-xs text-slate-400">
          Try clearing your search or category filter, or add a new expense to track it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {expenses.map((expense) => {
        const categoryKey = String(expense.category || "others").toLowerCase();
        const badgeStyle = BADGE_CLASSES[categoryKey] || BADGE_CLASSES.others;
        const isDeleting = deletingId === expense.expense_id;

        return (
          <div
            key={expense.expense_id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-white">{expense.title}</h3>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${badgeStyle}`}
                >
                  {categoryKey}
                </span>
              </div>
              <p className="text-xs text-slate-400">{expense.description}</p>
              <p className="text-[11px] text-slate-500">
                Created {formatDate(expense.created_at)}
                {expense.updated_at ? ` · Updated ${formatDate(expense.updated_at)}` : ""}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="text-base font-bold tabular-nums text-white">
                {Number(expense.amount ?? 0).toLocaleString()}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(expense)}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-300 transition hover:border-slate-700 hover:text-white"
                  aria-label={`Edit ${expense.title}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDelete(expense)}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-rose-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 disabled:opacity-50"
                  aria-label={`Delete ${expense.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

