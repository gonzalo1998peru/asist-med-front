// src/components/HeaderPrincipal.tsx
import { useRef, useState, useEffect } from "react";
import logoBaños from "../assets/logo-baños.png";
import { Link } from "react-router-dom";

interface HeaderPrincipalProps {
  nombreVisible?: string;
  onLogout?: () => void;
  onEditarPerfil?: () => void;
  /** default = grande, compact = medio, mini = más bajo (para formularios) */
  variant?: "default" | "compact" | "mini";
}

export default function HeaderPrincipal({
  nombreVisible = "Usuario",
  onLogout = () => {
    localStorage.clear();         // limpia token, usuario, nombreUsuario, etc
    window.location.href = "/login";  // redirige al login
  },
  onEditarPerfil = () => {
    window.location.href = "/perfil"; // o la ruta que uses para editar
  },
  variant = "default",
}: HeaderPrincipalProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ NUEVO: detectar si es admin desde localStorage (sin tocar props ni lógica existente)
  const rol = (typeof window !== "undefined"
    ? localStorage.getItem("rolUsuario")
    : ""
  )?.toLowerCase() || "";
  const esAdmin = rol === "admin";

  const cls = {
    wrapperH:
      variant === "mini" ? "h-12"
      : variant === "compact" ? "h-20"
      : "h-28",
    innerPad:
      variant === "mini" ? "max-w-[1100px] px-3"
      : variant === "compact" ? "max-w-[1200px] px-6"
      : "max-w-[1600px] px-10 lg:px-16",
    logoH:
      variant === "mini" ? "h-8"
      : variant === "compact" ? "h-12"
      : "h-16 lg:h-20",
    navText:
      variant === "mini" ? "text-xs"
      : variant === "compact" ? "text-sm"
      : "text-base",
    chip:
      variant === "mini" ? "w-7 h-7 text-[12px]"
      : variant === "compact" ? "w-10 h-10 text-base"
      : "w-10 h-10 text-base",
    btnPad:
      variant === "mini" ? "px-3 py-1.5"
      : variant === "compact" ? "px-5 py-2.5"
      : "px-5 py-2.5",
    helloText: variant === "mini" ? "text-[13px]" : variant === "compact" ? "text-sm" : "",
  };

  return (
    <header className={`relative z-10 text-white bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500 ${cls.wrapperH}`}>
      <div className={`w-full mx-auto h-full flex items-center justify-between ${cls.innerPad}`}>
        <div className="flex items-center gap-6">
          <img
            src={logoBaños}
            alt="Logo-baños"
            className={`${cls.logoH} w-auto drop-shadow`}
          />
          <nav className={`hidden md:flex items-center gap-6 font-semibold uppercase tracking-wide ${cls.navText}`}>
            <a className="hover:opacity-90" href="#">Inicio</a>
            <a className="hover:opacity-90" href="#">Registrar Paciente</a>
            <a className="hover:opacity-90" href="#">Historial Clínico</a>
            <Link className="hover:opacity-90" to="/predicciones">Predicciones IA</Link>
            <a className="hover:opacity-90" href="#">Reportes</a>
          </nav>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className={`flex items-center gap-3 backdrop-blur border border-white/20 rounded-full hover:bg-white/20 transition bg-white/10 ${cls.btnPad}`}
            title="Cuenta"
          >
            <span className={`inline-grid place-items-center rounded-full bg-white text-blue-700 font-bold ${cls.chip}`}>
              {(nombreVisible || "U").charAt(0).toUpperCase()}
            </span>
            <span className={`normal-case font-medium ${cls.helloText}`}>
              Hola Dr, <b>{nombreVisible || "…"}</b>
            </span>
            <svg className={`w-5 h-5 transition-transform ${menuOpen ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 10.17l3.71-2.94a.75.75 0 111.06 1.06l-4.24 3.36a.75.75 0 01-.94 0L5.21 8.29a.75.75 0 01.02-1.08z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white text-slate-800 rounded-xl shadow-xl overflow-hidden z-20">
              {/* ✅ NUEVO: solo admin ve este acceso */}
              {esAdmin && (
                <>
                  <button
                    onClick={() => { setMenuOpen(false); window.location.href = "/registrar-medico"; }}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50"
                  >
                    Registrar médico
                  </button>
                  <div className="h-px bg-slate-100" />
                </>
              )}

              <button
                onClick={() => { setMenuOpen(false); onEditarPerfil(); }}
                className="w-full text-left px-4 py-2.5 hover:bg-slate-50"
              >
                Editar perfil
              </button>
              <div className="h-px bg-slate-100" />
              <button
                onClick={() => { setMenuOpen(false); onLogout(); }}
                className="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50"
              >
                Salir
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
