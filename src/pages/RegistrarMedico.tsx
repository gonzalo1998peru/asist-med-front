import { useState, useEffect } from "react"; // ✅ NUEVO: useEffect
import { useNavigate } from "react-router-dom";
import api from "../services/api";
// import logo from "../assets/logo-baños.png"; // ajusta la ruta a tu logo

type Rol = "medico" | "triaje" | "admin";

export default function RegistrarMedico() {
  const navigate = useNavigate();
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [rol, setRol] = useState<Rol>("medico");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  // ✅ NUEVO: Guard de rol + asegurar token en header
  useEffect(() => {
    const rolLS = (localStorage.getItem("rolUsuario") || "").toLowerCase();
    if (rolLS !== "admin") {
      navigate("/login");
      return;
    }
    const token = localStorage.getItem("token");
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, [navigate]);

  const validar = () => {
    if (!nombreUsuario.trim()) return "El nombre de usuario es obligatorio.";
    if (nombreUsuario.length < 4) return "El usuario debe tener mínimo 4 caracteres.";
    if (!contrasena) return "La contraseña es obligatoria.";
    if (contrasena.length < 6) return "La contraseña debe tener mínimo 6 caracteres.";
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setOkMsg(null);

    const v = validar();
    if (v) {
      setErrorMsg(v);
      return;
    }

    try {
      setLoading(true);
      await api.post("/Auth/register", {
        NombreUsuario: nombreUsuario.trim(),
        Contrasena: contrasena,
        Rol: rol,
      });
      setOkMsg("Registro exitoso. ¡Ya puedes iniciar sesión!");
      setNombreUsuario("");
      setContrasena("");
      setRol("medico");
      // opcional: redirigir al login tras 1.5 s
      setTimeout(() => navigate("/login"), 1500);
    } catch (err: any) {
      // ✅ NUEVO: mensaje claro si el back devuelve 403 por no ser admin
      const status = err?.response?.status;
      if (status === 403) {
        setErrorMsg("Solo el administrador puede registrar médicos.");
      } else {
        const msg = err?.response?.data ?? "No se pudo registrar. Inténtalo nuevamente.";
        setErrorMsg(typeof msg === "string" ? msg : "No se pudo registrar. Inténtalo nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl p-8">
        {/* Header / Logo */}
        <div className="flex flex-col items-center mb-6">
          {/* <img src={logo} alt="Centro de Salud Baños" className="h-16 mb-3" /> */}
          <h1 className="text-2xl font-extrabold tracking-wide text-gray-800">
            REGISTRAR MÉDICO
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Crear una cuenta de acceso para el personal de salud
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {/* Nombre de usuario */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre de usuario
            </label>
            <input
              type="text"
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              placeholder="Ej: medico.huanuco"
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="Ingresa una contraseña"
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                aria-label={showPwd ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPwd ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Rol */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rol
            </label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value as Rol)}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="medico">Médico</option>
              <option value="triaje">Triaje</option>
              <option value="admin">Administrador</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              * Por defecto el backend asigna <b>medico</b> si no envías el rol.
            </p>
          </div>

          {/* Alertas */}
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-2">
              {errorMsg}
            </div>
          )}
          {okMsg && (
            <div className="rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm px-4 py-2">
              {okMsg}
            </div>
          )}

          {/* Botón */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 transition disabled:opacity-60 disabled:cursor-not-allowed shadow"
          >
            {loading ? "Registrando..." : "Crear cuenta"}
          </button>

          {/* CTA secundaria */}
          <div className="text-center text-sm text-gray-600 mt-1">
            ¿Ya tienes cuenta?{" "}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="text-blue-600 hover:underline"
            >
              Iniciar sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
