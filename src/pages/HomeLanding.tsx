// src/pages/HomeLanding.tsx
import { useNavigate } from "react-router-dom";
import HeaderPrincipal from "../components/HeaderPrincipal";
import heroImage from "../assets/doctor.png";

// helpers simples para leer nombre y rol desde token/localStorage
function getClaimFromToken(keys: string[]) {
  try {
    const t = localStorage.getItem("token");
    if (!t) return "";
    const payload = t.split(".")[1];
    if (!payload) return "";
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    for (const k of keys) if (json[k]) return String(json[k]);
    return "";
  } catch {
    return "";
  }
}

export default function HomeLanding() {
  const navigate = useNavigate();

  const nombreVisible =
    localStorage.getItem("nombreUsuario") ||
    getClaimFromToken([
      "unique_name",
      "name",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name",
    ]) ||
    "Usuario";

  const rolVisible =
    getClaimFromToken([
      "role",
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
    ])?.toLowerCase() || "";

  const esAdmin = rolVisible === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login");
  };

  return (
    <div
  className="min-h-screen bg-cover bg-center text-white"
  style={{ backgroundImage: "url('/src/assets/fondo.png')" }}
>
      {/* HEADER CON MENÚ DE USUARIO */}
      <HeaderPrincipal
        nombreVisible={nombreVisible}
        onLogout={handleLogout}
        onEditarPerfil={() => {}}
        variant="default"
      />

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
  <div className="mt-[-100px] md:mt-[-160px]">
    <h1 className="text-[42px] leading-[1.05] md:text-6xl font-extrabold">
    Prevencion que  <br /> salva vidas
  </h1>
  <p className="mt-6 text-lg/7 text-white/90 max-w-xl">
    Detecta enfermedades a tiempo con asistencia de inteligencia
    artificial para mejorar la atención clínica en el primer nivel.
  </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <button
              className="px-6 py-3 rounded-xl bg-white text-blue-700 font-semibold hover:bg-gray-100"
              onClick={() => navigate("/paciente-form")}
            >
              Test de prediccion
            </button>
            <button
              className="px-6 py-3 rounded-xl border border-white/50 hover:bg-white/10"
              onClick={() => navigate("/register")}
            >
              Historial clinico
            </button>
            

            {esAdmin && (
              <button
                className="px-6 py-3 rounded-xl border border-white/50 hover:bg-white/10"
                onClick={() => navigate("/registrar-medico")}
                title="Registrar nuevo usuario médico"
              >
                Registrar Médico
              </button>
            )}
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <img
  src={heroImage}
  alt="Médico general"
  className="max-w-full w-[380px] sm:w-[460px] md:w-[520px] lg:w-[600px] rounded-[28px] shadow-2xl object-contain"
/>

        </div>
      </section>
    </div>
  );
}
