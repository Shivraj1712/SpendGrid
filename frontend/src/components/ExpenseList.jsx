import { Pencil, Receipt, Trash2 } from "lucide-react";

const BADGE_CLASSES = {
  food: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
  entertainment: "bg-violet-500/10 text-violet-300 border-violet-500/25",
  utilities: "bg-cyan-500/10 text-cyan-300 border-cyan-500/25",
  transport: "bg-amber-500/10 text-amber-300 border-amber-500/25",
  shopping: "bg-pink-500/10 text-pink-300 border-pink-500/25",
  health: "bg-rose-500/10 text-rose-300 border-rose-500/25",
  others: "bg-slate-500/10 text-slate-300 border-slate-500/25",
};

const DOT_CLASSES = {
  food: "bg-emerald-400",
  entertainment: "bg-violet-400",
  utilities: "bg-cyan-400",
  transport: "bg-amber-400",
  shopping: "bg-pink-400",
  health: "bg-rose-400",
  others: "bg-slate-400",
};

function formatDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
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
      <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/60">
        <div className="divide-y divide-slate-800/80">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-800" />
                <div className="h-3 w-64 animate-pulse rounded bg-slate-800/70" />
              </div>
              <div className="h-5 w-16 animate-pulse rounded bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/90 text-slate-400 ring-1 ring-slate-700/60">
          <Receipt className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-white">No matching expenses</h3>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
          Adjust your search or category filter, or click Add Expense to record a new entry.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/60 shadow-sm">
      <div className="hidden grid-cols-12 items-center border-b border-slate-800/90 bg-slate-950/60 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:grid">
        <div className="col-span-5">Expense</div>
        <div className="col-span-2">Category</div>
        <div className="col-span-2">Date</div>
        <div className="col-span-2 text-right">Amount</div>
        <div className="col-span-1 text-right">Actions</div>
      </div>

      <div className="divide-y divide-slate-800/70">
        {expenses.map((expense) => {
          const categoryKey = String(expense.category || "others").toLowerCase();
          const badgeStyle = BADGE_CLASSES[categoryKey] || BADGE_CLASSES.others;
          const dotStyle = DOT_CLASSES[categoryKey] || DOT_CLASSES.others;
          const isDeleting = deletingId === expense.expense_id;

          return (
            <div
              key={expense.expense_id}
              className="group grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-slate-800/35 sm:grid-cols-12 sm:items-center sm:gap-4"
            >
              <div className="min-w-0 sm:col-span-5">
                <p className="truncate text-sm font-semibold text-white">{expense.title}</p>
                <p className="mt-0.5 truncate text-xs text-slate-400">{expense.description}</p>
              </div>

              <div className="sm:col-span-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${badgeStyle}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
                  {categoryKey}
                </span>
              </div>

              <div className="text-xs text-slate-400 sm:col-span-2">
                <span>{formatDate(expense.created_at)}</span>
                {expense.updated_at && (
                  <span className="block text-[10px] text-slate-500">
                    Edited {formatDate(expense.updated_at)}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between sm:col-span-3 sm:justify-end sm:gap-4">
                <span className="text-sm font-bold tabular-nums text-white sm:text-base">
                  {Number(expense.amount ?? 0).toLocaleString()}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(expense)}
                    className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
                    aria-label={`Edit ${expense.title}`}
                    title="Edit expense"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => onDelete(expense)}
                    className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
                    aria-label={`Delete ${expense.title}`}
                    title="Delete expense"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
