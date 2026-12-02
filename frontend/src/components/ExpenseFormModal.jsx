import { useEffect, useState } from "react";
import { EXPENSE_CATEGORIES } from "../api/expenses";
import Modal from "./Modal";

const INITIAL_FORM = {
  title: "",
  description: "",
  category: "food",
  amount: "",
};

function validateExpenseForm(values) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const category = String(values.category || "").toLowerCase().trim();
  const rawAmount = String(values.amount).trim();
  const parsedAmount = Number(rawAmount);

  if (title.length < 3 || title.length > 50) {
    errors.title = "Title must be between 3 and 50 characters.";
  }

  if (!description) {
    errors.description = "Description is required.";
  }

  if (!EXPENSE_CATEGORIES.includes(category)) {
    errors.category = "Select a valid category.";
  }

  if (!rawAmount || !Number.isInteger(parsedAmount) || parsedAmount <= 0) {
    errors.amount = "Amount must be a positive whole number (> 0).";
  }

  return errors;
}

export default function ExpenseFormModal({
  isOpen,
  initialExpense,
  onClose,
  onSubmit,
  submitting,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");

  const isEditing = Boolean(initialExpense);

  useEffect(() => {
    if (!isOpen) return;

    if (initialExpense) {
      setForm({
        title: initialExpense.title || "",
        description: initialExpense.description || "",
        category: EXPENSE_CATEGORIES.includes(
          String(initialExpense.category || "").toLowerCase()
        )
          ? String(initialExpense.category).toLowerCase()
          : "others",
        amount: String(initialExpense.amount ?? ""),
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setFieldErrors({});
    setApiError("");
  }, [isOpen, initialExpense]);

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");

    const errors = validateExpenseForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.toLowerCase(),
        amount: Number.parseInt(String(form.amount).trim(), 10),
      });
      onClose();
    } catch (err) {
      setApiError(err.message || "Could not save expense.");
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? "Edit Expense" : "Add New Expense"}
      subtitle={isEditing ? "Update the details of this expense." : "Record a new expense entry."}
      onClose={onClose}
    >
      {apiError && (
        <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">
            Title <span className="text-slate-500">(3–50 chars)</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g. Team Lunch"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.title}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="What was this expense for?"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm capitalize text-white outline-none transition focus:border-emerald-500"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="capitalize">
                  {cat}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.category}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Amount <span className="text-slate-500">(integer &gt; 0)</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={form.amount}
              onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
              placeholder="450"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
            />
            {fieldErrors.amount && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.amount}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
