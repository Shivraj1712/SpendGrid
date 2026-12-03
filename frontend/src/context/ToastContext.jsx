import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    border: "border-[#C6DFD0]",
    badge: "bg-[#EEF6F1] text-[#2F5541]",
    bar: "bg-[#2F5541]",
    Component: CheckCircle2,
  },
  error: {
    border: "border-[#F5C2C7]",
    badge: "bg-[#FEF2F2] text-[#991B1B]",
    bar: "bg-[#991B1B]",
    Component: AlertCircle,
  },
  warning: {
    border: "border-[#EAD6B7]",
    badge: "bg-[#FBF5EC] text-[#7D5420]",
    bar: "bg-[#9A6B2F]",
    Component: AlertTriangle,
  },
  info: {
    border: "border-[#E3C6CA]",
    badge: "bg-[#F7EEF0] text-[#722F37]",
    bar: "bg-[#722F37]",
    Component: Info,
  },
};

function ToastItem({ item, onDismiss, onPause, onResume }) {
  const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
  const Icon = style.Component;

  return (
    <div
      role="status"
      onMouseEnter={() => onPause(item.id)}
      onMouseLeave={() => onResume(item.id)}
      className={`sg-toast-enter pointer-events-auto relative overflow-hidden rounded-lg border bg-white shadow-md ${style.border}`}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${style.badge}`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.85} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#292524]">{item.title}</p>
          {item.description && (
            <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
              {item.description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          className="rounded p-1 text-[#6B625B] hover:bg-[#FAF7F1] hover:text-[#292524]"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {item.duration > 0 && (
        <div className="h-0.5 w-full bg-[#FAF7F1]">
          <div
            className={`sg-toast-progress h-full ${style.bar}`}
            style={{
              animationDuration: `${item.duration}ms`,
              animationPlayState: item.paused ? "paused" : "running",
            }}
          />
        </div>
      )}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const metaRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const entry = metaRef.current.get(id);
    if (entry?.timer) {
      clearTimeout(entry.timer);
    }
    metaRef.current.delete(id);
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id, remaining) => {
      if (remaining <= 0) return;
      const entry = metaRef.current.get(id);
      if (!entry) return;

      if (entry.timer) clearTimeout(entry.timer);
      entry.startedAt = Date.now();
      entry.remaining = remaining;
      entry.timer = setTimeout(() => {
        dismissToast(id);
      }, remaining);
    },
    [dismissToast]
  );

  const pauseToast = useCallback((id) => {
    const entry = metaRef.current.get(id);
    if (!entry || entry.paused) return;
    if (entry.timer) clearTimeout(entry.timer);
    const elapsed = Date.now() - entry.startedAt;
    entry.remaining = Math.max(0, entry.remaining - elapsed);
    entry.paused = true;
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, paused: true } : t)));
  }, []);

  const resumeToast = useCallback(
    (id) => {
      const entry = metaRef.current.get(id);
      if (!entry || !entry.paused) return;
      entry.paused = false;
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, paused: false } : t)));
      scheduleDismiss(id, entry.remaining || 1200);
    },
    [scheduleDismiss]
  );

  const showToast = useCallback(
    (titleOrMessage, descriptionOrOptions, type = "info", duration = 4200) => {
      if (!titleOrMessage) return;

      let description = "";
      let resolvedDuration = duration;

      if (typeof descriptionOrOptions === "string") {
        description = descriptionOrOptions;
      } else if (
        descriptionOrOptions &&
        typeof descriptionOrOptions === "object"
      ) {
        description = descriptionOrOptions.description || "";
        if (typeof descriptionOrOptions.duration === "number") {
          resolvedDuration = descriptionOrOptions.duration;
        }
      } else if (typeof descriptionOrOptions === "number") {
        resolvedDuration = descriptionOrOptions;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      setToasts((prev) => {
        const duplicate = prev.some(
          (item) =>
            item.type === type &&
            item.title === titleOrMessage &&
            item.description === description
        );
        if (duplicate) return prev;

        if (resolvedDuration > 0) {
          metaRef.current.set(id, {
            timer: null,
            startedAt: Date.now(),
            remaining: resolvedDuration,
            paused: false,
          });
          setTimeout(() => scheduleDismiss(id, resolvedDuration), 0);
        }

        return [
          ...prev.slice(-3),
          {
            id,
            title: titleOrMessage,
            description,
            type,
            duration: resolvedDuration,
            paused: false,
          },
        ];
      });
    },
    [scheduleDismiss]
  );

  const toast = useMemo(
    () => ({
      success: (title, descriptionOrOpts) =>
        showToast(title, descriptionOrOpts, "success"),
      error: (title, descriptionOrOpts) =>
        showToast(title, descriptionOrOpts, "error", 5200),
      warning: (title, descriptionOrOpts) =>
        showToast(title, descriptionOrOpts, "warning"),
      info: (title, descriptionOrOpts) => showToast(title, descriptionOrOpts, "info"),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:top-4 sm:bottom-auto sm:px-0"
      >
        {toasts.map((item) => (
          <ToastItem
            key={item.id}
            item={item}
            onDismiss={dismissToast}
            onPause={pauseToast}
            onResume={resumeToast}
          />
        ))}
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
