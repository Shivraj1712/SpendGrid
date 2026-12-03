import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Modal from "./Modal";

export default function EditProfileModal({
  isOpen,
  initialName = "",
  initialEmail = "",
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialName);
    setEmail(initialEmail);
    setError("");
  }, [isOpen, initialName, initialEmail]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Full name is required.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmit({ name: trimmedName, email: trimmedEmail });
      onClose(res?.message || "Profile details updated successfully.");
    } catch (err) {
      setError(err.message || "Could not update profile details.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title="Edit Profile Details"
      subtitle="Update the name and email linked to your account."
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
          <label htmlFor="profile-name" className="sg-label">
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="sg-input"
          />
        </div>

        <div>
          <label htmlFor="profile-email" className="sg-label">
            Email address
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="sg-input"
          />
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
            {submitting ? "Saving..." : "Save Details"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
