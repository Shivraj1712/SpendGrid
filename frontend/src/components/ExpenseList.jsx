import { Pencil, Receipt, Trash2 } from "lucide-react";
import { formatDate, formatINR, getCategoryMeta } from "../utils/formatters";

export default function ExpenseList({
  expenses = [],
  loading,
  deletingId,
  onEdit,
  onDelete,
  onCreate,
}) {
  if (loading) {
    return (
      <div className="sg-card overflow-hidden">
        <div className="divide-y divide-[#E8DCC6]">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-[#E8DCC6]/70" />
                <div className="h-3 w-64 animate-pulse rounded bg-[#FAF7F1]" />
              </div>
              <div className="h-4 w-20 animate-pulse rounded bg-[#E8DCC6]/70" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#B7A89A] bg-white px-6 py-14 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-[#E8DCC6] bg-[#FAF7F1] text-[#722F37]">
          <Receipt className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h3 className="text-sm font-semibold text-[#292524]">No transactions found</h3>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#6B625B]">
          No expenses match your current filters. Adjust your search or record a new expense.
        </p>
        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="sg-btn-primary mt-4 text-xs"
          >
            Add Expense
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="sg-card overflow-hidden">
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E8DCC6] bg-[#FAF7F1] text-[11px] font-semibold uppercase tracking-wider text-[#6B625B]">
              <th className="px-5 py-3">Transaction</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DCC6]/80 text-sm">
            {expenses.map((expense) => {
              const meta = getCategoryMeta(expense.category);
              const isDeleting = deletingId === expense.expense_id;

              return (
                <tr
                  key={expense.expense_id}
                  className="hover:bg-[#FAF7F1]/70"
                >
                  <td className="max-w-xs px-5 py-3.5">
                    <p className="truncate font-medium text-[#292524]">{expense.title}</p>
                    <p className="mt-0.5 truncate text-xs text-[#6B625B]">
                      {expense.description}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      {meta.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#57534E]">
                    <span>{formatDate(expense.created_at)}</span>
                    {expense.updated_at && (
                      <span className="block text-[10px] text-[#8C8177]">
                        Edited {formatDate(expense.updated_at)}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums text-[#292524]">
                    {formatINR(expense.amount)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(expense)}
                        className="rounded-md p-1.5 text-[#6B625B] hover:bg-[#FAF7F1] hover:text-[#292524]"
                        aria-label={`Edit ${expense.title}`}
                        title="Edit expense"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => onDelete(expense)}
                        className="rounded-md p-1.5 text-[#6B625B] hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-50"
                        aria-label={`Delete ${expense.title}`}
                        title="Delete expense"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#E8DCC6] sm:hidden">
        {expenses.map((expense) => {
          const meta = getCategoryMeta(expense.category);
          const isDeleting = deletingId === expense.expense_id;

          return (
            <div key={expense.expense_id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#292524]">
                    {expense.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B625B]">{expense.description}</p>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-[#292524]">
                  {formatINR(expense.amount)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    {meta.label}
                  </span>
                  <span className="text-[11px] text-[#6B625B]">
                    {formatDate(expense.created_at)}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(expense)}
                    className="rounded-md border border-[#E8DCC6] bg-[#FAF7F1] p-1.5 text-[#57534E] hover:text-[#292524]"
                    aria-label={`Edit ${expense.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => onDelete(expense)}
                    className="rounded-md border border-[#E8DCC6] bg-[#FAF7F1] p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                    aria-label={`Delete ${expense.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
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
