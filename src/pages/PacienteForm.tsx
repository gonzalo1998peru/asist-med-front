// src/pages/PacienteForm.tsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Modal from "../Modal";
import HeaderPrincipal from "../components/HeaderPrincipal";

export default function PacienteForm() {
  // -------------------- HEADER: estado y handlers --------------------
  const [nombreVisible, setNombreVisible] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const n = localStorage.getItem("nombreUsuario") || "Sebas";
    setNombreVisible(n);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEditarPerfil = () => { console.log("Editar perfil"); };
  const handleLogout = () => { console.log("Salir"); };
  // ------------------------------------------------------------------

  const [dni, setDni] = useState("");
  const [edad, setEdad] = useState<number>(0);
  const [sexo, setSexo] = useState<"M" | "F">("M");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // estado del modal
  const [modal, setModal] = useState<{
    open: boolean;
    type: "success" | "error" | "info";
    title: string;
    message: string;
    onPrimary?: () => void;
  }>({ open: false, type: "info", title: "", message: "" });

  const openModal = (p: Partial<typeof modal>) =>
    setModal((m) => ({ ...m, open: true, ...p }));
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  const validarDni = (v: string) => /^[0-9]{8}$/.test(v);
  const dniValido = validarDni(dni);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dniClean = dni.trim();

    if (!validarDni(dniClean)) {
      return openModal({
        type: "error",
        title: "DNI inválido",
        message: "El DNI debe tener exactamente 8 dígitos numéricos.",
      });
    }
    if (edad < 0 || edad > 110) {
      return openModal({
        type: "error",
        title: "Edad fuera de rango",
        message: "La edad debe estar entre 0 y 110.",
      });
    }

    try {
      setLoading(true);
      await api.post("/Paciente", {
        dni: dniClean,
        edad,
        sexo,
        telefono: telefono.trim() || null,
        direccion: direccion.trim() || null,
      });

      openModal({
        type: "success",
        title: "Paciente registrado",
        message: "El registro se guardó correctamente.",
        onPrimary: () => navigate(`/registro/triaje/${dniClean}`),
      });
    } catch (err: any) {
      console.error("AXIOS ERROR POST /Paciente =>", {
        message: err?.message,
        code: err?.code,
        status: err?.response?.status,
        statusText: err?.response?.statusText,
        data: err?.response?.data,
        url: err?.config?.baseURL + err?.config?.url,
        baseURL: err?.config?.baseURL,
        method: err?.config?.method,
      });

      const status = err?.response?.status;
      const data = err?.response?.data;
      const msg =
        (typeof data === "string" ? data : data?.message || data?.title) ||
        (err?.code === "ERR_NETWORK" ? "No se pudo conectar con la API." : err?.message) ||
        "Error al registrar el paciente.";

      const yaExiste =
        status === 409 ||
        (status === 400 && String(msg).toLowerCase().includes("ya está registrado")) ||
        String(msg).toLowerCase().includes("ya está registrado");

      if (yaExiste) {
        openModal({
          type: "info",
          title: "Paciente ya registrado",
          message: `${msg}${status ? ` (HTTP ${status})` : ""}`,
          onPrimary: () => navigate(`/registro/triaje/${dniClean}`),
        });
      } else {
        openModal({
          type: "error",
          title: "No se pudo registrar",
          message: `${msg}${status ? ` (HTTP ${status})` : ""}`,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const guardarBorrador = () => {
    localStorage.setItem(
      "paciente_draft",
      JSON.stringify({ dni, edad, sexo, telefono, direccion })
    );
    openModal({
      type: "success",
      title: "Borrador guardado",
      message: "Se guardó localmente en este equipo.",
    });
  };

  return (
    <>
      <div className="min-h-screen bg-[#F5F7FB]">
        {/* 🔹 Header compacto SOLO para vistas internas */}
        <HeaderPrincipal
          variant="compact"
          nombreVisible={nombreVisible}
          onLogout={handleLogout}
          onEditarPerfil={handleEditarPerfil}
        />

        {/* 🔹 Contenedor compacto: ancho menor + leve escala */}
        <div className="mx-auto max-w-[1100px] px-6 md:scale-[0.9] origin-top">
          {/* ===== PASOS ===== */}
          <nav className="bg-white border-b border-gray-100 rounded-b-xl">
            <ul className="flex flex-wrap gap-8 text-sm lg:text-base py-4 px-4">
              <li className="text-blue-700 font-semibold flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-blue-600 inline-block" />
                Registro paciente
              </li>
              <li className="text-gray-500">Triaje</li>
              <li className="text-gray-500">Evaluación Clínica</li>
              <li className="text-gray-500">Evaluación GI</li>
              <li className="text-gray-500">Evaluación Nutrición</li>
              <li className="text-gray-500">Diagnóstico</li>
            </ul>
          </nav>

          {/* ===== CONTENIDO ===== */}
          <main className="py-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              {/* 🔻 OJO: antes tenías otro <HeaderPrincipal /> aquí.
                  Lo quitamos para no duplicar el header dentro de la tarjeta. */}

              {/* Formulario */}
              <form onSubmit={onSubmit} className="px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* DNI */}
                  <div className="relative">
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">DNI</label>
                    <input
                      type="text"
                      value={dni}
                      onChange={(e) => setDni(e.target.value.replace(/\D/g, "").slice(0, 8))}
                      placeholder="8 dígitos"
                      maxLength={8}
                      required
                      className={`border p-3.5 w-full rounded-lg focus:outline-none focus:ring-2 ${
                        dniValido
                          ? "border-green-400 focus:ring-green-300"
                          : "border-gray-300 focus:ring-blue-300"
                      }`}
                    />
                    {dniValido && (
                      <svg
                        className="w-5 h-5 text-green-500 absolute right-3 top-[48px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    {!dniValido && dni.length > 0 && (
                      <p className="text-xs text-red-600 mt-1">El DNI debe tener 8 dígitos</p>
                    )}
                  </div>

                  {/* Edad + Sexo */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-1.5 text-sm font-medium text-gray-700">Edad</label>
                      <input
                        type="number"
                        value={edad}
                        onChange={(e) => setEdad(Number(e.target.value))}
                        min={0}
                        max={110}
                        required
                        placeholder="Edad"
                        className="border border-gray-300 p-3.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                      />
                    </div>
                    <div>
                      <label className="block mb-1.5 text-sm font-medium text-gray-700">Sexo</label>
                      <select
                        value={sexo}
                        onChange={(e) => setSexo(e.target.value as "M" | "F")}
                        className="border border-gray-300 p-3.5 w-full rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                      >
                        <option value="F">Femenino</option>
                        <option value="M">Masculino</option>
                      </select>
                    </div>
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">Teléfono</label>
                    <input
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value.replace(/\D/g, "").slice(0, 9))}
                      maxLength={9}
                      placeholder="9 dígitos"
                      className="border border-gray-300 p-3.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                  </div>

                  {/* Dirección */}
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">
                      Dirección <span className="text-gray-400">(opcional)</span>
                    </label>
                    <input
                      type="text"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value.slice(0, 200))}
                      placeholder="Urbanización / Jr. / Av. / N°"
                      className="border border-gray-300 p-3.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                  </div>
                </div>

                {/* Footer de la tarjeta */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-10">
                  <p className="text-sm text-gray-500">No reemplaza al médico</p>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={guardarBorrador}
                      className="px-5 py-2.5 rounded-lg border bg-white text-gray-800 hover:bg-gray-50"
                      disabled={loading}
                    >
                      Guardar borrador
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className={`px-6 py-2.5 rounded-lg text-white ${
                        loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      {loading ? "Guardando..." : "Continuar"}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Aviso legal */}
            <p className="text-xs text-gray-500 mt-6">
              La información proporcionada será utilizada de acuerdo con las leyes de protección de datos.
            </p>
          </main>
        </div>
      </div>

      {/* MODAL */}
      <Modal
        open={modal.open}
        onClose={() => {
          if (modal.onPrimary) modal.onPrimary();
          closeModal();
        }}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        primaryText="Aceptar"
        onPrimary={() => {
          if (modal.onPrimary) modal.onPrimary();
          closeModal();
        }}
      />
    </>
  );
}
