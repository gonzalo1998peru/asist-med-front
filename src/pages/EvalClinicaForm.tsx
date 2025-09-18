// src/pages/EvalClinicaForm.tsx
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import Modal from "../Modal";
import HeaderPrincipal from "../components/HeaderPrincipal";

type YesNo = "Si" | "No" | "";

// DTO idéntico al modelo C#
interface EvalClinicaDTO {
  id?: number;
  dni: string;
  antecedente_uso_ains?: YesNo;
  alergias_conocidas?: YesNo;
  fatiga?: YesNo;
  antecedente_eda?: YesNo;
  antecedentes_diabetes_familiar?: YesNo;
  perdida_peso_no_intencional?: YesNo;
  fatiga_2?: YesNo;
  nauseas?: YesNo;
  antecedente_tabaquismo?: YesNo;
  observaciones?: string;
}

export default function EvalClinicaForm() {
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

  // ---------------- STATE ----------------
  const [antecedente_uso_ains, setAins] = useState<YesNo>("");
  const [alergias_conocidas, setAlergias] = useState<YesNo>("");
  const [fatiga, setFatiga] = useState<YesNo>("");
  const [antecedente_eda, setEda] = useState<YesNo>("");
  const [antecedentes_diabetes_familiar, setDiabetesFam] = useState<YesNo>("");
  const [perdida_peso_no_intencional, setPerdidaPeso] = useState<YesNo>("");
  const [fatiga_2, setFatiga2] = useState<YesNo>("");
  const [nauseas, setNauseas] = useState<YesNo>("");
  const [antecedente_tabaquismo, setTabaquismo] = useState<YesNo>("");
  const [observaciones, setObs] = useState<string>("");

  const [loading, setLoading] = useState(false);

  // ---------------- MODAL ----------------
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

  // ---------------- PREFILL ----------------
  useEffect(() => {
    if (!dni) return;
    (async () => {
      try {
        const { data } = await api.get<EvalClinicaDTO>(`/EvaluacionGeneralMed/${dni}`);
        setAins(data.antecedente_uso_ains ?? "");
        setAlergias(data.alergias_conocidas ?? "");
        setFatiga(data.fatiga ?? "");
        setEda(data.antecedente_eda ?? "");
        setDiabetesFam(data.antecedentes_diabetes_familiar ?? "");
        setPerdidaPeso(data.perdida_peso_no_intencional ?? "");
        setFatiga2(data.fatiga_2 ?? "");
        setNauseas(data.nauseas ?? "");
        setTabaquismo(data.antecedente_tabaquismo ?? "");
        setObs(data.observaciones ?? "");
      } catch {
        // sin previo
      }
    })();
  }, [dni]);

  // ---------------- VALIDAR + SUBMIT ----------------
  const validar = () => {
    const req = [
      antecedente_uso_ains,
      alergias_conocidas,
      fatiga,
      antecedente_eda,
      antecedentes_diabetes_familiar,
      perdida_peso_no_intencional,
      fatiga_2,
      nauseas,
      antecedente_tabaquismo,
    ];
    return req.every((v) => v === "Si" || v === "No");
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
        message: "Completa todas las preguntas (Sí/No).",
      });

    try {
      setLoading(true);
      const payload: EvalClinicaDTO = {
        dni,
        antecedente_uso_ains,
        alergias_conocidas,
        fatiga,
        antecedente_eda,
        antecedentes_diabetes_familiar,
        perdida_peso_no_intencional,
        fatiga_2,
        nauseas,
        antecedente_tabaquismo,
        observaciones,
      };
      await api.post("/EvaluacionGeneralMed", payload);
      openModal({
        type: "success",
        title: "Evaluación clínica guardada",
        message: "La evaluación se registró correctamente.",
        onPrimary: () => navigate(`/registro/eval-gastro/${dni}`),
      });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Error al registrar la evaluación.";
      openModal({ type: "error", title: "No se pudo guardar", message: String(msg) });
    } finally {
      setLoading(false);
    }
  };

  // ---------------- ROW (radios Sí/No) - compacto y alineado ----------------
  const RowYN = ({
    label,
    name,
    value,
    onChange,
  }: {
    label: string;
    name: string;
    value: YesNo;
    onChange: (v: YesNo) => void;
  }) => (
    <tr className="border-b last:border-none">
      {/* Campo */}
      <td className="py-1.5 px-3 text-left whitespace-nowrap leading-tight">
        {label}
      </td>

      {/* Sí */}
      <td className="py-1.5 px-2 w-20 text-center align-middle">
        <label className="flex justify-center items-center gap-1">
          <input
            type="radio"
            name={name}
            value="Si"
            checked={value === "Si"}
            onChange={() => onChange("Si")}
            className="h-3.5 w-3.5"
          />
          <span className="text-xs leading-none">Sí</span>
        </label>
      </td>

      {/* No */}
      <td className="py-1.5 px-2 w-20 text-center align-middle">
        <label className="flex justify-center items-center gap-1">
          <input
            type="radio"
            name={name}
            value="No"
            checked={value === "No"}
            onChange={() => onChange("No")}
            className="h-3.5 w-3.5"
          />
        <span className="text-xs leading-none">No</span>
        </label>
      </td>
    </tr>
  );

  return (
    <>
      <div className="min-h-screen bg-[#F5F7FB]">
        <HeaderPrincipal
          nombreVisible={nombreVisible}
          onLogout={handleLogout}
          onEditarPerfil={handleEditarPerfil}
          variant="mini"
        />

        {/* Steps */}
        <nav className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4">
            <ul className="flex flex-wrap gap-6 text-xs py-2">
              <li className="text-blue-700 font-semibold flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />
                Registro paciente
              </li>
              <li className="text-blue-700 font-semibold">Triaje</li>
              <li className="text-blue-700 font-semibold">Evaluación Clínica</li>
              <li className="text-gray-500">Evaluación GI</li>
              <li className="text-gray-500">Evaluación Nutrición</li>
              <li className="text-gray-500">Diagnóstico</li>
            </ul>
          </div>
        </nav>

        {/* Card compacto */}
        <main className="max-w-3xl mx-auto px-4 py-4">
          <div className="bg-white rounded-xl shadow border border-gray-200">
            <div className="px-4 py-4 border-b">
              <h2 className="text-lg font-semibold">
                Evaluación Clínica (Médico General)
              </h2>
              <p className="text-xs text-gray-500">
                DNI: <span className="font-mono">{dni}</span>
              </p>
            </div>

            <form onSubmit={onSubmit} className="px-4 py-4">
              {/* Tabla centrada y alineada */}
              <div className="w-full flex justify-center">
                <table className="w-full max-w-[700px] text-sm table-fixed">
                <colgroup><col /><col style={{ width: "5rem" }} /><col style={{ width: "5rem" }} /></colgroup>
                  <thead>
                    <tr className="border-b">
                      <th className="py-1.5 px-3 text-left">Campo</th>
                      <th className="py-1.5 px-2 text-center">Sí</th>
                      <th className="py-1.5 px-2 text-center">No</th>
                    </tr>
                  </thead>

                  <tbody>
                    <RowYN
                      label="Uso reciente de AINES"
                      name="uso-aines"
                      value={antecedente_uso_ains}
                      onChange={setAins}
                    />
                    <RowYN
                      label="Alergias conocidas"
                      name="alergias"
                      value={alergias_conocidas}
                      onChange={setAlergias}
                    />
                    <RowYN
                      label="Fatiga"
                      name="fatiga"
                      value={fatiga}
                      onChange={setFatiga}
                    />
                    <RowYN
                      label="Antecedente de EDA"
                      name="eda"
                      value={antecedente_eda}
                      onChange={setEda}
                    />
                    <RowYN
                      label="Diabetes en la familia"
                      name="diabetes-fam"
                      value={antecedentes_diabetes_familiar}
                      onChange={setDiabetesFam}
                    />
                    <RowYN
                      label="Pérdida de peso no intencional"
                      name="perdida-peso"
                      value={perdida_peso_no_intencional}
                      onChange={setPerdidaPeso}
                    />
                    <RowYN
                      label="Fatiga (2)"
                      name="fatiga-2"
                      value={fatiga_2}
                      onChange={setFatiga2}
                    />
                    <RowYN
                      label="Náuseas"
                      name="nauseas"
                      value={nauseas}
                      onChange={setNauseas}
                    />
                    <RowYN
                      label="Tabaquismo"
                      name="tabaquismo"
                      value={antecedente_tabaquismo}
                      onChange={setTabaquismo}
                    />
                  </tbody>
                </table>
              </div>

              {/* Observaciones compactas */}
              <div className="mt-3">
                <label className="block mb-1 text-xs text-center">Observaciones</label>
                <div className="flex justify-center">
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObs(e.target.value)}
                    className="w-full max-w-[700px] border rounded-lg p-2 h-16 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <div className="mt-3 flex justify-center">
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
