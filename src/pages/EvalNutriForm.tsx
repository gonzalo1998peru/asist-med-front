// src/pages/EvalNutriForm.tsx
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../Modal";
import HeaderPrincipal from "../components/HeaderPrincipal";

type YesNo = "Si" | "No" | "";
type Freq = "Baja" | "Media" | "Alta" | "";

interface EvalNutriDTO {
  id?: number;
  dni: string;
  frecuencia_ultraprocesados?: Freq;
  cantidad_comidas_dia?: number;
  perdida_peso_nutricion?: YesNo;
  sintoma_deficiencia_nutricional?: YesNo;
  frutas_verduras?: YesNo;
  cantidadAguaDia?: number;
  observaciones?: string | null;
}
interface PrediccionIAResultado {
  diagnostico_final: string;
  diagnostico_medico?: string;
  diagnostico_gastro?: string;
  diagnostico_nutri?: string;
  porcentaje?: string | number;
}
interface PrediccionIAResponse {
  mensaje: string;
  resultado_ia: PrediccionIAResultado;
}

export default function EvalNutriForm() {
  const { dni } = useParams<{ dni: string }>();
  const navigate = useNavigate();

  // ---------- Header unificado ----------
  const [nombreVisible, setNombreVisible] = useState<string>("");

  useEffect(() => {
    try {
      const rawUsuario = localStorage.getItem("usuario");
      const obj = rawUsuario ? JSON.parse(rawUsuario) : null;
      const nombre =
        localStorage.getItem("nombreUsuario") ||
        obj?.nombre ||
        obj?.NombreUsuario ||
        "";
      setNombreVisible((nombre || "Usuario").toString());
    } catch {
      setNombreVisible("Usuario");
    }
  }, []);

  const handleEditarPerfil = () => {
    // Tu lógica real (navegar, abrir modal, etc.)
    console.log("Editar perfil");
    // navigate("/perfil");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login");
  };
  // --------------------------------------

  const [frecuencia_ultraprocesados, setFreq] = useState<Freq>("");
  const [cantidad_comidas_dia, setComidas] = useState<number | "">("");
  const [perdida_peso_nutricion, setPerdidaPeso] = useState<YesNo>("");
  const [sintoma_deficiencia_nutricional, setDefNutri] = useState<YesNo>("");
  const [frutas_verduras, setFrutasVerduras] = useState<YesNo>("");
  const [cantidadAguaDia, setAgua] = useState<number | "">("");
  const [observaciones, setObs] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [predLoading, setPredLoading] = useState(false);
  const [predError, setPredError] = useState<string | null>(null);
  const [predData, setPredData] = useState<PrediccionIAResultado | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Modal genérico para validaciones/errores
  const [modal, setModal] = useState<{
    open: boolean;
    type: "success" | "error" | "info";
    title: string;
    message: string;
  }>({ open: false, type: "info", title: "", message: "" });
  const openModal = (p: Partial<typeof modal>) =>
    setModal((m) => ({ ...m, open: true, ...p }));
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  useEffect(() => {
    if (!dni) return;
    (async () => {
      try {
        const { data } = await api.get<EvalNutriDTO>(`/EvaluacionNutricion/${dni}`);
        setFreq((data.frecuencia_ultraprocesados as Freq) ?? "");
        setComidas(data.cantidad_comidas_dia ?? "");
        setPerdidaPeso((data.perdida_peso_nutricion as YesNo) ?? "");
        setDefNutri((data.sintoma_deficiencia_nutricional as YesNo) ?? "");
        setFrutasVerduras((data.frutas_verduras as YesNo) ?? "");
        setAgua(data.cantidadAguaDia ?? "");
        setObs(data.observaciones ?? "");
      } catch {
        // sin prefill previo
      }
    })();
  }, [dni]);

  const validar = () => {
    if (!frecuencia_ultraprocesados) return false;
    if (cantidad_comidas_dia === "" || Number(cantidad_comidas_dia) <= 0) return false;
    if (cantidadAguaDia === "" || Number(cantidadAguaDia) < 0) return false;
    const yn: (YesNo | "")[] = [
      perdida_peso_nutricion,
      sintoma_deficiencia_nutricional,
      frutas_verduras,
    ];
    if (yn.some((v) => v !== "Si" && v !== "No")) return false;
    return true;
  };

  const formatPorcentaje = (p?: string | number) => {
    if (p === undefined || p === null) return "—";
    if (typeof p === "number") return p <= 1 ? `${(p * 100).toFixed(2)}%` : `${p.toFixed(2)}%`;
    const s = p.trim();
    if (s.endsWith("%")) return s;
    const n = Number(s);
    if (!isNaN(n)) return n <= 1 ? `${(n * 100).toFixed(2)}%` : `${n.toFixed(2)}%`;
    return s;
    };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dni)
      return openModal({
        type: "error",
        title: "Falta DNI",
        message: "No se encontró el DNI en la ruta.",
      });
    if (!validar())
      return openModal({
        type: "error",
        title: "Campos incompletos",
        message: "Completa todos los campos requeridos.",
      });

    try {
      setLoading(true);
      // 1) Guardar nutrición
      const payload: EvalNutriDTO = {
        dni,
        frecuencia_ultraprocesados,
        cantidad_comidas_dia: Number(cantidad_comidas_dia),
        perdida_peso_nutricion,
        sintoma_deficiencia_nutricional,
        frutas_verduras,
        cantidadAguaDia: Number(cantidadAguaDia),
        observaciones,
      };
      await api.post("/EvaluacionNutricion", payload);

      // 2) Predicción IA
      setPredLoading(true);
      setPredError(null);
      setShowModal(true);
      const resp = await api.post<PrediccionIAResponse>(`/PrediccionIA/predict/${dni}`);
      const resultado = resp?.data?.resultado_ia;
      if (!resultado) throw new Error("La API no devolvió 'resultado_ia'.");
      setPredData(resultado);
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.title ||
        err?.message ||
        "Error al registrar o predecir.";
      setPredError(String(msg));
      setPredData(null);
      setShowModal(true);
    } finally {
      setPredLoading(false);
      setLoading(false);
    }
  };

  const SelectYN = (p: {
    label: string;
    value: YesNo;
    onChange: (v: YesNo) => void;
  }) => (
    <div>
      <label className="block mb-1">{p.label}</label>
      <select
        value={p.value}
        onChange={(e) => p.onChange(e.target.value as YesNo)}
        className="border p-2 w-full rounded"
      >
        <option value="">Seleccione…</option>
        <option value="Si">Si</option>
        <option value="No">No</option>
      </select>
    </div>
  );

  return (
    <>
      <div className="min-h-screen bg-[#F5F7FB] overflow-y-auto">
        {/* Header unificado */}
        <HeaderPrincipal
          nombreVisible={nombreVisible}
          onLogout={handleLogout}
          onEditarPerfil={handleEditarPerfil}
        />

        {/* Steps */}
        <nav className="bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-6">
            <ul className="flex flex-wrap gap-8 text-sm py-3">
              <li className="text-blue-700 font-semibold flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-blue-600 inline-block" />
                Registro paciente
              </li>
              <li className="text-blue-700 font-semibold">Triaje</li>
              <li className="text-blue-700 font-semibold">Evaluación Clínica</li>
              <li className="text-blue-700 font-semibold">Evaluación GI</li>
              <li className="text-blue-700 font-semibold">Evaluación Nutrición</li>
              <li className="text-gray-500">Diagnóstico</li>
            </ul>
          </div>
        </nav>

        {/* Card */}
        <main className="max-w-3xl mx-auto px-4 py-1">
  <div className="bg-white rounded-xl shadow border border-gray-200">
    <div className="px-3 py-2 border-b">
      <h2 className="text-[17px] font-semibold">Evaluación Nutricional</h2>
      <p className="text-[12px] text-gray-500">DNI: <span className="font-mono">{dni}</span></p>
    </div>

            <form onSubmit={onSubmit} className="px-3 py-2 text-[13px]">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="block mb-1">Frecuencia de ultraprocesados</label>
                  <select
                    value={frecuencia_ultraprocesados}
                    onChange={(e) => setFreq(e.target.value as Freq)}
                    className="border p-2 w-full rounded"
                  >
                    <option value="">Seleccione…</option>
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Comidas por día</label>
                  <input
                    type="number"
                    min={1}
                    value={cantidad_comidas_dia}
                    onChange={(e) =>
                      setComidas(e.target.value === "" ? "" : +e.target.value)
                    }
                    className="border p-2 w-full rounded"
                  />
                </div>

                <SelectYN
                  label="Pérdida de peso reciente"
                  value={perdida_peso_nutricion}
                  onChange={setPerdidaPeso}
                />
                <SelectYN
                  label="Síntomas de deficiencia nutricional"
                  value={sintoma_deficiencia_nutricional}
                  onChange={setDefNutri}
                />
                <SelectYN
                  label="Consume frutas/verduras a diario"
                  value={frutas_verduras}
                  onChange={setFrutasVerduras}
                />

                <div>
                  <label className="block mb-1">Agua al día (litros)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={cantidadAguaDia}
                    onChange={(e) =>
                      setAgua(e.target.value === "" ? "" : +e.target.value)
                    }
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1">Observaciones</label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObs(e.target.value)}
                    rows={3}
                    className="border p-2 w-full rounded"
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-8 py-3 rounded-xl text-white text-lg font-semibold ${
                    loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {loading ? "Guardando..." : "Diagnosticar"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>

      {/* Modal RESULTADO IA */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-semibold">Resultado de IA</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {predLoading && <p className="text-gray-600">Procesando predicción...</p>}

              {predError && !predLoading && (
                <div className="rounded-lg bg-red-50 p-3 text-red-700">
                  <p className="font-medium">No se pudo obtener la predicción</p>
                  <p className="text-sm mt-1">{predError}</p>
                </div>
              )}

              {predData && !predLoading && (
                <div className="space-y-2">
                  <div className="rounded-lg border p-3">
                    <p className="text-sm text-gray-500">Diagnóstico final</p>
                    <p className="text-lg font-bold">{predData.diagnostico_final}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-lg border p-3">
                      <p className="text-xs text-gray-500">Diagnóstico médico</p>
                      <p className="font-medium">
                        {predData.diagnostico_medico ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <p className="text-xs text-gray-500">Diagnóstico gastro</p>
                      <p className="font-medium">
                        {predData.diagnostico_gastro ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <p className="text-xs text-gray-500">Diagnóstico nutricional</p>
                      <p className="font-medium">
                        {predData.diagnostico_nutri ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border p-3">
                      <p className="text-xs text-gray-500">Confianza / Porcentaje</p>
                      <p className="font-medium">
                        {formatPorcentaje(predData.porcentaje)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setShowModal(false)}
              >
                Cerrar
              </button>
              <button
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                onClick={() => {
                  setShowModal(false);
                  navigate(`/registro/diagnostico/${dni}`);
                }}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal genérico */}
      <Modal
        open={modal.open}
        onClose={() => closeModal()}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        primaryText="Aceptar"
        onPrimary={() => closeModal()}
      />
    </>
  );
}
