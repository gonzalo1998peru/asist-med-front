import { createPortal } from "react-dom";
import { useEffect } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  message?: string | React.ReactNode;
  type?: "success" | "error" | "info";
  primaryText?: string;
  onPrimary?: () => void;
  secondaryText?: string;
  onSecondary?: () => void;
};

function lockScroll() {
  const html = document.documentElement;
  const body = document.body;

  // contador de locks para no “desbloquear” si hubiera otro modal
  const current = Number(html.dataset.scrollLocks ?? 0) + 1;
  html.dataset.scrollLocks = String(current);

  html.classList.add("overflow-hidden");
  body.classList.add("overflow-hidden");
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";
}

function unlockScroll() {
  const html = document.documentElement;
  const body = document.body;

  const current = Math.max(0, Number(html.dataset.scrollLocks ?? 0) - 1);
  html.dataset.scrollLocks = String(current);

  if (current === 0) {
    html.classList.remove("overflow-hidden");
    body.classList.remove("overflow-hidden");
    html.style.overflow = "";
    body.style.overflow = "";
  }
}

export default function Modal({
  open,
  onClose,
  title = "",
  message = "",
  type = "info",
  primaryText = "Aceptar",
  onPrimary,
  secondaryText,
  onSecondary,
}: ModalProps) {
  // Si no está abierto, no montes nada
  if (!open) return null;

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onEsc);
    lockScroll();

    // cleanup SIEMPRE: al cerrar, al desmontar, o si navegas de ruta
    return () => {
      document.removeEventListener("keydown", onEsc);
      unlockScroll();
    };
  }, [onClose]);

  const palette =
    type === "success"
      ? { ring: "ring-green-200", badge: "bg-green-100 text-green-700", icon: "text-green-600" }
      : type === "error"
      ? { ring: "ring-red-200", badge: "bg-red-100 text-red-700", icon: "text-red-600" }
      : { ring: "ring-blue-200", badge: "bg-blue-100 text-blue-700", icon: "text-blue-600" };

  const Icon = () => (
    <svg className={`w-6 h-6 ${palette.icon}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      {type === "success" && <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />}
      {type === "error" && <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />}
      {type === "info" && <circle cx="12" cy="12" r="9" />}
    </svg>
  );

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative w-[92%] max-w-md rounded-2xl bg-white shadow-xl ring-1 ${palette.ring} p-5`}>
        <div className="flex items-start gap-3">
          <span className={`inline-flex items-center justify-center rounded-full ${palette.badge} w-9 h-9`}>
            <Icon />
          </span>
          <div className="flex-1">
            {title && <h3 className="text-lg font-semibold">{title}</h3>}
            <div className="mt-1 text-sm text-gray-600">{message}</div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          {secondaryText && (
            <button
              type="button"
              onClick={onSecondary ?? onClose}
              className="px-4 py-2 rounded-lg border bg-white hover:bg-gray-50"
            >
              {secondaryText}
            </button>
          )}
          <button
            type="button"
            onClick={onPrimary ?? onClose}
            className={`px-4 py-2 rounded-lg text-white ${
              type === "error"
                ? "bg-red-600 hover:bg-red-700"
                : type === "success"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {primaryText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
