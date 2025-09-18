// src/pages/TriajeForm.tsx
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import api from "../services/api";
import Modal from "../Modal";
import HeaderPrincipal from "../components/HeaderPrincipal";

export default function TriajeForm() {
  const { dni } = useParams<{ dni: string }>();
  const navigate = useNavigate();

  // -------------------- HEADER --------------------
  const [nombreVisible, setNombreVisible] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const n = localStorage.getItem("nombreUsuario") || "Usuario";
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

  const handleEditarPerfil = () => {};
  const handleLogout = () => {};
  // ------------------------------------------------

  // ---------------- FORM STATE ----------------
  type NumOrEmpty = number | "";
  const [peso, setPeso] = useState<NumOrEmpty>("");
  const [talla, setTalla] = useState<NumOrEmpty>("");
  const [presion_sistolica, setPS] = useState<NumOrEmpty>("");
  const [presion_diastolica, setPD] = useState<NumOrEmpty>("");
  const [frecuencia_cardiaca, setFC] = useState<NumOrEmpty>("");
  const [frecuencia_respiratoria, setFR] = useState<NumOrEmpty>("");
  const [temperatura, setTemp] = useState<NumOrEmpty>("");
  const [saturacion_oxigeno, setSpO2] = useState<NumOrEmpty>("");
  const [glucosa_capilar, setGlu] = useState<NumOrEmpty>("");
  const [observacion, setObs] = useState<string>("");
  const [loading, setLoading] = useState(false);

  // Helper para convertir "1,65" o "1.65" a número
  const toNum = (v: number | "" | string) =>
    typeof v === "number" ? v : v === "" ? NaN : Number(String(v).replace(",", "."));

  // IMC calculado
  const imc =
    peso !== "" && talla !== ""
      ? (toNum(peso) / (toNum(talla) * toNum(talla))).toFixed(2)
      : "";

  // ---------------- SUBMIT ----------------
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dni) {
      openModal({ type: "error", title: "Falta DNI", message: "No se encontró el DNI en la ruta." });
      return;
    }

    const required = [
      peso, talla, presion_sistolica, presion_diastolica, frecuencia_cardiaca,
      frecuencia_respiratoria, temperatura, saturacion_oxigeno, imc, glucosa_capilar
    ];
    if (required.some(v => v === "")) {
      openModal({ type: "error", title: "Campos incompletos", message: "Completa todos los campos de triaje." });
      return;
    }

    const p = toNum(peso), t = toNum(talla);
    if (!(t > 0 && t <= 2.5)) {
      openModal({ type: "error", title: "Talla inválida", message: "Usa metros, por ejemplo 1.65." });
      return;
    }
    if (!(p > 0 && p <= 300)) {
      openModal({ type: "error", title: "Peso inválido", message: "El peso debe ser mayor a 0 y razonable." });
      return;
    }

    try {
  setLoading(true);
  // 🔁 Reemplaza TODO este objeto del POST por este:
await api.post("/SignosVitales", {
  dni,
  peso: toNum(peso),
  talla: toNum(talla),
  presion_sistolica: toNum(presion_sistolica),
  presion_diastolica: toNum(presion_diastolica),
  frecuencia_cardiaca: toNum(frecuencia_cardiaca),
  frecuencia_respiratoria: toNum(frecuencia_respiratoria),
  temperatura: toNum(temperatura),
  saturacion_oxigeno: toNum(saturacion_oxigeno),
  glucosa_capilar: toNum(glucosa_capilar),
  imc: imc === "" ? null : Number(imc),
  // 👇 clave correcta para que se persista en la BD
  variableAuxiliar: observacion?.trim() || null,
});


  openModal({
    type: "success",
    title: "Triaje guardado",
    message: "Se registró correctamente.",
    onPrimary: () => navigate(`/registro/eval-clinica/${dni}`),
  });
} catch (err) {
  console.error("Error guardando triaje:", err);
  openModal({ type: "error", title: "No se pudo guardar", message: "Intenta nuevamente." });
} finally {
  setLoading(false);
}
  };

  // ---------------- MODAL ----------------
  const [modal, setModal] = useState<{
    open: boolean;
    type: "success" | "error" | "info";
    title: string;
    message: string;
    onPrimary?: () => void;
  }>({ open: false, type: "info", title: "", message: "" });

  const openModal = (p: Partial<typeof modal>) => setModal((m) => ({ ...m, open: true, ...p }));
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  // ---------------- UI (compacto) ----------------
  return (
    <>
      <div className="min-h-screen bg-[#F5F7FB]">
        <HeaderPrincipal
          nombreVisible={nombreVisible}
          onLogout={handleLogout}
          onEditarPerfil={handleEditarPerfil}
          variant="mini"
        />

        {/* Steps compactos */}
        <nav className="bg-white shadow-sm">
          <div className="max-w-3xl mx-auto px-3">
            <ul className="flex flex-wrap gap-5 text-xs py-2">
              <li className="text-blue-700 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                Registro paciente
              </li>
              <li className="text-blue-700 font-semibold">Triaje</li>
              <li className="text-gray-500">Evaluación Clínica</li>
              <li className="text-gray-500">Evaluación GI</li>
              <li className="text-gray-500">Evaluación Nutrición</li>
              <li className="text-gray-500">Diagnóstico</li>
            </ul>
          </div>
        </nav>

        {/* Card MÁS angosto y MÁS bajo (menor padding/gap/altura de inputs) */}
        <main className="max-w-3xl mx-auto px-3 py-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="px-4 py-3 border-b">
              <h1 className="text-base md:text-lg font-semibold leading-tight">Triaje</h1>
              <p className="text-[11px] text-gray-500 mt-1">
                DNI: <span className="font-mono">{dni}</span>
              </p>
            </div>

            <form onSubmit={onSubmit} className="px-4 py-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 text-xs">Peso (kg)</label>
                  <input
                    type="number"
                    value={peso}
                    onChange={(e) => setPeso(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="60"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs">Talla (m)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={talla}
                    onChange={(e) => setTalla(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="1.65"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-xs">PA Sistólica</label>
                  <input
                    type="number"
                    value={presion_sistolica}
                    onChange={(e) => setPS(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="120"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs">PA Diastólica</label>
                  <input
                    type="number"
                    value={presion_diastolica}
                    onChange={(e) => setPD(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="80"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-xs">Frecuencia Cardíaca</label>
                  <input
                    type="number"
                    value={frecuencia_cardiaca}
                    onChange={(e) => setFC(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="75"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs">Frecuencia Respiratoria</label>
                  <input
                    type="number"
                    value={frecuencia_respiratoria}
                    onChange={(e) => setFR(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="16"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-xs">Temperatura (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={temperatura}
                    onChange={(e) => setTemp(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="36.7"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs">Saturación O₂ (%)</label>
                  <input
                    type="number"
                    value={saturacion_oxigeno}
                    onChange={(e) => setSpO2(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="98"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-xs">IMC</label>
                  <input
                    type="text"
                    value={imc}
                    disabled
                    className="w-full border rounded-lg p-2 h-8 text-sm bg-gray-100 text-gray-700"
                    placeholder="Se calcula automáticamente"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs">Glucosa capilar (mg/dL)</label>
                  <input
                    type="number"
                    value={glucosa_capilar}
                    onChange={(e) => setGlu(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="90"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-xs">Observación (opcional)</label>
                  <input
                    type="text"
                    value={observacion}
                    onChange={(e) => setObs(e.target.value)}
                    className="w-full border rounded-lg p-2 h-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="Añadir observación"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-6 py-2 rounded-lg text-white text-sm font-semibold ${
                    loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {loading ? "Guardando..." : "Continuar"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>

      {/* Modal */}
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
