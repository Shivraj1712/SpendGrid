import { formatCategoryLabel, formatDate, formatINR } from "../utils/formatters";
import Modal from "./Modal";

export default function DeleteExpenseModal({
  expense,
  deleting,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={Boolean(expense)}
      title="Delete Expense"
      subtitle="This will permanently remove the transaction from your ledger."
      onClose={onClose}
    >
      {expense && (
        <div className="space-y-5">
          <div className="rounded-md border border-[#E8DCC6] bg-[#FAF7F1] p-4 text-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#292524]">{expense.title}</p>
                <p className="mt-1 text-[#57534E]">{expense.description}</p>
              </div>
              <span className="shrink-0 text-sm font-bold tabular-nums text-[#722F37]">
                {formatINR(expense.amount)}
              </span>
            </div>
            <p className="mt-3 text-[11px] text-[#6B625B]">
              {formatCategoryLabel(expense.category)} · {formatDate(expense.created_at)}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#E8DCC6] pt-4">
            <button
              type="button"
              disabled={deleting}
              onClick={onClose}
              className="sg-btn-secondary text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => onConfirm(expense.expense_id)}
              className="sg-btn-danger text-xs"
            >
              {deleting ? "Deleting..." : "Delete Expense"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
