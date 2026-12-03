import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { EXPENSE_CATEGORIES } from "../api/expenses";
import { formatCategoryLabel } from "../utils/formatters";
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
    errors.amount = "Enter a positive whole-number amount in INR (> 0).";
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
      title={isEditing ? "Edit Expense" : "Add Expense"}
      subtitle={
        isEditing
          ? "Update the transaction details below."
          : "Record a new INR expense in your ledger."
      }
      onClose={onClose}
    >
      {apiError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-[#F5C2C7] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="expense-title" className="sg-label">
            Title <span className="font-normal text-[#8C8177]">(3–50 chars)</span>
          </label>
          <input
            id="expense-title"
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g. Monthly Grocery Run"
            className="sg-input"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.title}</p>
          )}
        </div>

        <div>
          <label htmlFor="expense-description" className="sg-label">
            Description
          </label>
          <textarea
            id="expense-description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Notes or merchant details"
            className="sg-input resize-none"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="expense-category" className="sg-label">
              Category
            </label>
            <select
              id="expense-category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              className="sg-input"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {formatCategoryLabel(cat)}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.category}</p>
            )}
          </div>

          <div>
            <label htmlFor="expense-amount" className="sg-label">
              Amount <span className="font-normal text-[#8C8177]">(INR)</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[#6B625B]">
                ₹
              </span>
              <input
                id="expense-amount"
                type="number"
                min="1"
                step="1"
                value={form.amount}
                onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                placeholder="500"
                className="sg-input pl-7 tabular-nums"
              />
            </div>
            {fieldErrors.amount && (
              <p className="mt-1 text-xs text-[#991B1B]">{fieldErrors.amount}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E8DCC6] pt-4">
          <button type="button" onClick={onClose} className="sg-btn-secondary text-xs">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="sg-btn-primary text-xs">
            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Add Expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
