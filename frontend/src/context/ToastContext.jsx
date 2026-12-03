import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    accent: "border-l-4 border-l-[#2F5541]",
    icon: "text-[#2F5541]",
    Component: CheckCircle2,
  },
  error: {
    accent: "border-l-4 border-l-[#991B1B]",
    icon: "text-[#991B1B]",
    Component: AlertCircle,
  },
  info: {
    accent: "border-l-4 border-l-[#722F37]",
    icon: "text-[#722F37]",
    Component: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 4000) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          dismissToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }
    },
    [dismissToast]
  );

  const toast = useMemo(
    () => ({
      success: (message, duration) => showToast(message, "success", duration),
      error: (message, duration) => showToast(message, "error", duration),
      info: (message, duration) => showToast(message, "info", duration),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
          const Icon = style.Component;

          return (
            <div
              key={item.id}
              role="status"
              className={`sg-toast-enter pointer-events-auto flex items-start gap-3 rounded-lg border border-[#E8DCC6] bg-white px-4 py-3 text-[#292524] shadow-md ${style.accent}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon}`} strokeWidth={1.75} />
              <p className="flex-1 text-xs font-medium leading-relaxed text-[#292524]">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                className="rounded p-0.5 text-[#6B625B] hover:bg-[#FAF7F1] hover:text-[#292524]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
