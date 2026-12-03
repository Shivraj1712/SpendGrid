import { useEffect, useId } from "react";
import { X } from "lucide-react";

export function Modal({ isOpen, title, subtitle, onClose, children }) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#292524]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="sg-modal-enter w-full max-w-md rounded-lg border border-[#E8DCC6] bg-white p-6 shadow-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#E8DCC6] pb-4">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-[#292524]">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#6B625B]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#6B625B] hover:bg-[#FAF7F1] hover:text-[#292524]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

export default Modal;
