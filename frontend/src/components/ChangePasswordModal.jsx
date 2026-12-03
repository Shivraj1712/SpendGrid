import { useEffect, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import Modal from "./Modal";

export default function ChangePasswordModal({ isOpen, onClose, onSubmit }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setPassword("");
    setShowPassword(false);
    setError("");
  }, [isOpen]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmit({ password });
      onClose(res?.message || "Password updated successfully.");
    } catch (err) {
      setError(err.message || "Could not update password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title="Change Password"
      subtitle="Enter a new password with at least 8 characters."
      onClose={() => onClose()}
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-[#F5C2C7] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-password" className="sg-label">
            New Password <span className="font-normal text-[#8C8177]">(min 8 characters)</span>
          </label>
          <div className="relative">
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="sg-input pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B625B] hover:text-[#292524]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E8DCC6] pt-4">
          <button
            type="button"
            onClick={() => onClose()}
            className="sg-btn-secondary text-xs"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="sg-btn-primary text-xs">
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
