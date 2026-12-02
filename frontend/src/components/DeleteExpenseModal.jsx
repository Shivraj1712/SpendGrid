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
      subtitle="This action cannot be undone."
      onClose={onClose}
    >
      {expense && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <p className="font-semibold text-white">{expense.title}</p>
            <p className="mt-1 text-slate-400">{expense.description}</p>
            <p className="mt-2 font-medium text-emerald-400">
              Amount: {Number(expense.amount ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={deleting}
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => onConfirm(expense.expense_id)}
              className="rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-400 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete Expense"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

