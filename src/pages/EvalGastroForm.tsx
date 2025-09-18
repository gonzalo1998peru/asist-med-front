// src/pages/EvalGastroForm.tsx
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import api from "../services/api";
import Modal from "../Modal";
import HeaderPrincipal from "../components/HeaderPrincipal";

type YesNo = "Si" | "No" | "";

interface EvalGIDTO {
  id?: number;
  dni: string;
  duracion_sintomas_dias?: number;
  dolor_abdominal?: YesNo | "";
  zona_dolor_abdominal?: string;
  cambios_deposiciones?: YesNo | "";
  sangrado_digestivo?: YesNo | "";
  infecciones_recientes?: YesNo | "";
  perdida_apetito?: YesNo | "";
  vomitos?: YesNo | "";
  distension_abdominal?: YesNo | "";
  diarrea?: YesNo | "";
  reflujo_gastroesofagico?: YesNo | "";
  antecedente_gastritis?: YesNo | "";
  antecedente_ulcera?: YesNo | "";
  antecedente_colitis?: YesNo | "";
  observaciones?: string;
}

export default function EvalGastroForm() {
  const { dni } = useParams<{ dni: string }>();
  const navigate = useNavigate();

  // Header mini
  const [nombreVisible, setNombreVisible] = useState<string>("");
  useEffect(() => {
    try {
      const rawUsuario = localStorage.getItem("usuario");
      const obj = rawUsuario ? JSON.parse(rawUsuario) : null;
      const nombre =
        localStorage.getItem("nombreUsuario") ||
        obj?.nombre ||
        obj?.NombreUsuario ||
        "Usuario";
      setNombreVisible(String(nombre));
    } catch {
      setNombreVisible("Usuario");
    }
  }, []);
  const handleEditarPerfil = () => {};
  const handleLogout = () => {};

  // Estado
  const [duracion_sintomas_dias, setDuracion] = useState<number | "">("");
  const [dolor_abdominal, setDolorAbdominal] = useState<YesNo>("");
  const [zona_dolor_abdominal, setZonaDolor] = useState<string>("");

  const [cambios_deposiciones, setCambiosDep] = useState<YesNo>("");
  const [sangrado_digestivo, setSangrado] = useState<YesNo>("");
  const [infecciones_recientes, setInfecciones] = useState<YesNo>("");
  const [perdida_apetito, setPerdidaApetito] = useState<YesNo>("");
  const [vomitos, setVomitos] = useState<YesNo>("");
  const [distension_abdominal, setDistension] = useState<YesNo>("");
  const [diarrea, setDiarrea] = useState<YesNo>("");
  const [reflujo_gastroesofagico, setReflujo] = useState<YesNo>("");
  const [antecedente_gastritis, setGastritis] = useState<YesNo>("");
  const [antecedente_ulcera, setUlcera] = useState<YesNo>("");
  const [antecedente_colitis, setColitis] = useState<YesNo>("");
  const [observaciones, setObs] = useState<string>("");

  const [loading, setLoading] = useState(false);

  // Modal
  const [modal, setModal] = useState({
    open: false,
    type: "info" as "success" | "error" | "info",
    title: "",
    message: "",
    onPrimary: undefined as undefined | (() => void),
  });
  const openModal = (p: Partial<typeof modal>) =>
    setModal((m) => ({ ...m, open: true, ...p }));
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  // Prefill
  useEffect(() => {
    if (!dni) return;
    (async () => {
      try {
        const { data } = await api.get<EvalGIDTO>(`/EvaluacionGI/${dni}`);
        setDuracion(data.duracion_sintomas_dias ?? "");
        setDolorAbdominal((data.dolor_abdominal as YesNo) ?? "");
        setZonaDolor(data.zona_dolor_abdominal ?? "");
        setCambiosDep((data.cambios_deposiciones as YesNo) ?? "");
        setSangrado((data.sangrado_digestivo as YesNo) ?? "");
        setInfecciones((data.infecciones_recientes as YesNo) ?? "");
        setPerdidaApetito((data.perdida_apetito as YesNo) ?? "");
        setVomitos((data.vomitos as YesNo) ?? "");
        setDistension((data.distension_abdominal as YesNo) ?? "");
        setDiarrea((data.diarrea as YesNo) ?? "");
        setReflujo((data.reflujo_gastroesofagico as YesNo) ?? "");
        setGastritis((data.antecedente_gastritis as YesNo) ?? "");
        setUlcera((data.antecedente_ulcera as YesNo) ?? "");
        setColitis((data.antecedente_colitis as YesNo) ?? "");
        setObs(data.observaciones ?? "");
      } catch {}
    })();
  }, [dni]);

  // Validar + submit
  const validar = () => {
    if (duracion_sintomas_dias === "" || Number(duracion_sintomas_dias) < 0) return false;
    const reqYN: (YesNo | "")[] = [
      dolor_abdominal,
      cambios_deposiciones,
      sangrado_digestivo,
      infecciones_recientes,
      perdida_apetito,
      vomitos,
      distension_abdominal,
      diarrea,
      reflujo_gastroesofagico,
      antecedente_gastritis,
      antecedente_ulcera,
      antecedente_colitis,
    ];
    if (reqYN.some((v) => v !== "Si" && v !== "No")) return false;
    if (dolor_abdominal === "Si" && !zona_dolor_abdominal.trim()) return false;
    return true;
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
        message:
          "Completa duración y todas las preguntas (Sí/No). Si hay dolor abdominal, indica la zona.",
      });

    try {
      setLoading(true);
      const payload: EvalGIDTO = {
        dni,
        duracion_sintomas_dias: Number(duracion_sintomas_dias),
        dolor_abdominal,
        zona_dolor_abdominal: dolor_abdominal === "Si" ? zona_dolor_abdominal : "",
        cambios_deposiciones,
        sangrado_digestivo,
        infecciones_recientes,
        perdida_apetito,
        vomitos,
        distension_abdominal,
        diarrea,
        reflujo_gastroesofagico,
        antecedente_gastritis,
        antecedente_ulcera,
        antecedente_colitis,
        observaciones,
      };
      await api.post("/EvaluacionGI", payload);
      openModal({
        type: "success",
        title: "Evaluación GI guardada",
        message: "Se registró correctamente.",
        onPrimary: () => navigate(`/registro/eval-nutri/${dni}`),
      });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Error al registrar la evaluación GI.";
      openModal({ type: "error", title: "No se pudo guardar", message: String(msg) });
    } finally {
      setLoading(false);
    }
  };

  // Fila Sí/No compacta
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
      <td className="py-1 px-2 text-left whitespace-nowrap text-[13px] leading-tight">
        {label}
      </td>
      <td className="py-1 px-1 w-16 text-center align-middle">
        <label className="flex justify-center items-center gap-1">
          <input
            type="radio"
            name={name}
            value="Si"
            checked={value === "Si"}
            onChange={() => onChange("Si")}
            className="h-3.5 w-3.5"
          />
          <span className="text-[12px] leading-none">Sí</span>
        </label>
      </td>
      <td className="py-1 px-1 w-16 text-center align-middle">
        <label className="flex justify-center items-center gap-1">
          <input
            type="radio"
            name={name}
            value="No"
            checked={value === "No"}
            onChange={() => onChange("No")}
            className="h-3.5 w-3.5"
          />
          <span className="text-[12px] leading-none">No</span>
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

        <nav className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4">
            <ul className="flex flex-wrap gap-6 text-xs py-1.5">
              <li className="text-blue-700 font-semibold flex items-center gap-2">
                <span className="w-[10px] h-[10px] rounded-full bg-blue-600 inline-block" />
                Registro paciente
              </li>
              <li className="text-blue-700 font-semibold">Triaje</li>
              <li className="text-blue-700 font-semibold">Evaluación Clínica</li>
              <li className="text-blue-700 font-semibold">Evaluación GI</li>
              <li className="text-gray-500">Evaluación Nutrición</li>
              <li className="text-gray-500">Diagnóstico</li>
            </ul>
          </div>
        </nav>

        {/* CARD COMPACTO */}
        <main className="max-w-3xl mx-auto px-4 py-1">
          <div className="bg-white rounded-xl shadow border border-gray-200">
            <div className="px-3 py-2 border-b">
              <h2 className="text-[17px] font-semibold">Evaluación Gastrointestinal</h2>
              <p className="text-[12px] text-gray-500">
                DNI: <span className="font-mono">{dni}</span>
              </p>
            </div>

            <form onSubmit={onSubmit} className="px-3 py-2">
              {/* Duración + Dolor (más bajo) */}
              <div className="w-full max-w-[680px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="block mb-0.5 text-[12px]">Duración de síntomas (días)</label>
                  <input
                    type="number"
                    min={0}
                    value={duracion_sintomas_dias}
                    onChange={(e) =>
                      setDuracion(e.target.value === "" ? "" : +e.target.value)
                    }
                    className="border rounded-md px-2 py-1.5 w-full text-[13px]"
                  />
                </div>
                <div>
                  <label className="block mb-0.5 text-[12px]">Dolor abdominal</label>
                  <select
                    value={dolor_abdominal}
                    onChange={(e) => setDolorAbdominal(e.target.value as YesNo)}
                    className="border rounded-md px-2 py-1.5 w-full text-[13px]"
                  >
                    <option value="">Seleccione…</option>
                    <option value="Si">Si</option>
                    <option value="No">No</option>
                  </select>
                </div>

                {dolor_abdominal === "Si" && (
                  <div className="md:col-span-2">
                    <label className="block mb-0.5 text-[12px]">Zona de dolor abdominal</label>
                    <input
                      type="text"
                      value={zona_dolor_abdominal}
                      onChange={(e) => setZonaDolor(e.target.value)}
                      placeholder="Ej: epigastrio, hipogastrio, FID…"
                      className="border rounded-md px-2 py-1.5 w-full text-[13px]"
                    />
                  </div>
                )}
              </div>

              {/* Tabla Sí/No compacta */}
              <div className="w-full flex justify-center">
                <table className="w-full max-w-[680px] text-[13px] table-fixed">
                 <colgroup><col /><col style={{ width: "4.5rem" }} /><col style={{ width: "4.5rem" }} /></colgroup>

                  <thead>
                    <tr className="border-b">
                      <th className="py-1 px-2 text-left">Campo</th>
                      <th className="py-1 px-1 text-center">Sí</th>
                      <th className="py-1 px-1 text-center">No</th>
                    </tr>
                  </thead>
                  <tbody>
                    <RowYN label="Cambios en deposiciones" name="cambios" value={cambios_deposiciones} onChange={setCambiosDep} />
                    <RowYN label="Sangrado digestivo" name="sangrado" value={sangrado_digestivo} onChange={setSangrado} />
                    <RowYN label="Infecciones recientes" name="infecciones" value={infecciones_recientes} onChange={setInfecciones} />
                    <RowYN label="Pérdida de apetito" name="apetito" value={perdida_apetito} onChange={setPerdidaApetito} />
                    <RowYN label="Vómitos" name="vomitos" value={vomitos} onChange={setVomitos} />
                    <RowYN label="Distensión abdominal" name="distension" value={distension_abdominal} onChange={setDistension} />
                    <RowYN label="Diarrea" name="diarrea" value={diarrea} onChange={setDiarrea} />
                    <RowYN label="Reflujo gastroesofágico" name="reflujo" value={reflujo_gastroesofagico} onChange={setReflujo} />
                    <RowYN label="Antecedente de gastritis" name="gastritis" value={antecedente_gastritis} onChange={setGastritis} />
                    <RowYN label="Antecedente de úlcera" name="ulcera" value={antecedente_ulcera} onChange={setUlcera} />
                    <RowYN label="Antecedente de colitis" name="colitis" value={antecedente_colitis} onChange={setColitis} />
                  </tbody>
                </table>
              </div>

              {/* Observaciones más baja */}
              <div className="mt-2">
                <label className="block mb-0.5 text-[11px] text-center">Observaciones</label>
                <div className="flex justify-center">
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObs(e.target.value)}
                    className="w-full max-w-[680px] border rounded-md px-2 py-1.5 h-14 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <div className="mt-2 flex justify-center pb-1">
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-5 py-1.5 rounded-lg text-white text-[13px] font-semibold ${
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
