// src/pages/Login.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import logoBanos from "../assets/logo-baños.png"; // 👈 importa tu logo

export default function Login() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!nombreUsuario || !contrasena) {
      setErrorMsg("Ingrese usuario y contraseña.");
      return;
    }

    try {
      setLoading(true);

      type LoginResponse = {
        token: string;
        usuario: { id: number; nombre: string; rol: string };
      };

      const { data } = await api.post<LoginResponse>("/Auth/login", {
        NombreUsuario: nombreUsuario,
        Contrasena: contrasena,
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
      localStorage.setItem("nombreUsuario", data.usuario?.nombre || nombreUsuario);
localStorage.setItem("rolUsuario", data.usuario?.rol || "");
localStorage.setItem("usuarioId", String(data.usuario?.id ?? ""));

      navigate("/");
    } catch (err: any) {
      const status = err?.response?.status;
      setErrorMsg(
        status === 401 ? "Credenciales incorrectas." : "No se pudo iniciar sesión."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-200 to-slate-400 p-4">
      <div className="w-full max-w-md rounded-2xl shadow-xl overflow-hidden bg-white">
        
        {/* Barra superior con logo ocupando todo */}
<div className="bg-blue-700 w-full h-32 flex items-center justify-center">
  <img
    src={logoBanos}
    alt="Centro de Salud Baños"
    className="w-full h-full object-contain p-2 bg-white rounded-sm"
  />
</div>

        {/* Contenido del formulario */}
        <div className="p-6 sm:p-8">
          {/* Título centrado */}
          <h2 className="text-center text-xl font-bold text-gray-800 mb-6 uppercase">
            Iniciar Sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Nombre de usuario
              </label>
              <input
                value={nombreUsuario}
                onChange={(e) => setNombreUsuario(e.target.value)}
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ingrese su usuario"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Contraseña</label>
              <div className="relative">
                <input
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  type={showPw ? "text" : "password"}
                  className="w-full border rounded-lg p-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ingrese su contraseña"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                  title={showPw ? "Ocultar" : "Mostrar"}
                >
                  {showPw ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-2">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg py-3 font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Ingresando..." : "Iniciar Sesión"}
            </button>

            <div className="text-center">
              <button
                type="button"
                className="text-sm text-blue-700 hover:underline"
                onClick={() => alert("Solicite el reseteo al administrador.")}
              >
                ¿Olvidó su contraseña?
              </button>

              
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
