// src/shared/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

function isJwtExpired(token: string): boolean {
  try {
    const [, payloadB64] = token.split(".");
    if (!payloadB64) return true;
    const json = JSON.parse(atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/")));
    const expSec = Number(json?.exp);
    if (!expSec) return true;
    return expSec * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export default function ProtectedRoute() {
  const [status, setStatus] = useState<"checking" | "ok" | "nope">("checking");

  useEffect(() => {
    const token = localStorage.getItem("token");

    // 1) No hay token -> fuera
    if (!token) {
      localStorage.removeItem("usuario");
      setStatus("nope");
      return;
    }

    // 2) Token vencido -> limpiar y fuera
    if (isJwtExpired(token)) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      setStatus("nope");
      return;
    }

    // 3) Configurar header Authorization
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    // 4) Si ya tenemos usuario cacheado, OK inmediato
    const rawUser = localStorage.getItem("usuario");
    if (rawUser) {
      setStatus("ok");
      return;
    }

    // 5) Hidratar usuario desde backend; si falla, fuera
    api
      .get("/Auth/me")
      .then((res) => {
        localStorage.setItem("usuario", JSON.stringify(res.data)); // { id, nombre, rol, ... }
        setStatus("ok");
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        setStatus("nope");
      });
  }, []);

  if (status === "checking") return <div className="p-6">Cargando…</div>;
  if (status === "nope") return <Navigate to="/login" replace />;

  return <Outlet />;
}
