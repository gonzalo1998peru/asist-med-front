// src/pages/DiagnosticoPage.tsx
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

/* ===== Tipos DTO (igual a tu backend) ===== */
type YesNo = "Si" | "No" | "";
type Freq = "Baja" | "Media" | "Alta" | "";

interface PacienteDTO {
  dni: string;
  edad: number;
  sexo: "M" | "F" | string;
}

interface SignosVitalesDTO {
  dni: string;
  peso: number;
  talla: number;
  presion_sistolica: number;
  presion_diastolica: number;
  frecuencia_cardiaca: number;
  frecuencia_respiratoria: number;
  temperatura: number;
  saturacion_oxigeno: number;
  imc: number;
  glucosa_capilar: number;
  variableAuxiliar?: string | null;
  variable_auxiliar?: string | null; // por si viene en snake_case
}

interface EvalClinicaDTO {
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
}

interface EvalGIDTO {
  dni: string;
  duracion_sintomas_dias?: number;
  dolor_abdominal?: YesNo;
  zona_dolor_abdominal?: string;
  cambios_deposiciones?: YesNo;
  sangrado_digestivo?: YesNo;
  infecciones_recientes?: YesNo;
  perdida_apetito?: YesNo;
  vomitos?: YesNo;
  distension_abdominal?: YesNo;
  diarrea?: YesNo;
  reflujo_gastroesofagico?: YesNo;
  antecedente_gastritis?: YesNo;
  antecedente_ulcera?: YesNo;
  antecedente_colitis?: YesNo;
}

interface EvalNutriDTO {
  dni: string;
  frecuencia_ultraprocesados?: Freq;
  cantidad_comidas_dia?: number;
  perdida_peso_nutricion?: YesNo;
  sintoma_deficiencia_nutricional?: YesNo;
  frutas_verduras?: YesNo;
  cantidadAguaDia?: number;
}

/* ===== Tipo de respuesta del POST /PrediccionIA ===== */
interface PrediccionIAApiResponse {
  mensaje: string;
  resultado_ia: {
    diagnostico_final?: string;
    diagnostico_medico?: string;
    diagnostico_gastro?: string;
    diagnostico_nutri?: string;
    porcentaje?: string | number;
    [k: string]: any;
  };
}

/* ===== Componente ===== */
type AnyRec = Record<string, any>;

export default function DiagnosticoPage() {
  const { dni } = useParams<{ dni: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [resultado, setResultado] = useState<AnyRec | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dtoDefault = useMemo(
    () => ({
      Dni: dni ?? "",
      edad: 0,
      sexo: "F",
      peso: 0,
      talla: 0,
      presion_sistolica: 0,
      presion_diastolica: 0,
      frecuencia_cardiaca: 0,
      frecuencia_respiratoria: 0,
      temperatura: 0,
      saturacion_oxigeno: 0,
      imc: 0,
      glucosa_capilar: 0,
      variable_auxiliar: "",
      antecedente_uso_ains: "No" as YesNo,
      alergias_conocidas: "No" as YesNo,
      fatiga: "No" as YesNo,
      antecedente_eda: "No" as YesNo,
      antecedentes_diabetes_familiar: "No" as YesNo,
      perdida_peso_no_intencional: "No" as YesNo,
      fatiga_2: "No" as YesNo,
      nauseas: "No" as YesNo,
      antecedente_tabaquismo: "No" as YesNo,
      duracion_sintomas_dias: 0,
      dolor_abdominal: "No" as YesNo,
      zona_dolor_abdominal: "",
      cambios_deposiciones: "No" as YesNo,
      sangrado_digestivo: "No" as YesNo,
      infecciones_recientes: "No" as YesNo,
      perdida_apetito: "No" as YesNo,
      vomitos: "No" as YesNo,
      distension_abdominal: "No" as YesNo,
      diarrea: "No" as YesNo,
      reflujo_gastroesofagico: "No" as YesNo,
      antecedente_gastritis: "No" as YesNo,
      antecedente_ulcera: "No" as YesNo,
      antecedente_colitis: "No" as YesNo,
      frecuencia_ultraprocesados: "Baja" as Freq,
      cantidad_comidas_dia: 3,
      perdida_peso_nutricion: "No" as YesNo,
      sintoma_deficiencia_nutricional: "No" as YesNo,
      frutas_verduras: "No" as YesNo,
      cantidadAguaDia: 2
    }),
    [dni]
  );

  useEffect(() => {
    if (!dni) return;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        // Traer cada bloque con su tipo (si falla alguno, seguimos con defaults)
        let pac: PacienteDTO | null = null;
        let sv: SignosVitalesDTO | null = null;
        let eg: EvalClinicaDTO | null = null;
        let gi: EvalGIDTO | null = null;
        let nu: EvalNutriDTO | null = null;

        try { const { data } = await api.get<PacienteDTO>(`/Paciente/${dni}`); pac = data; } catch {}
        try { const { data } = await api.get<SignosVitalesDTO>(`/SignosVitales/${dni}`); sv = data; } catch {}
        try { const { data } = await api.get<EvalClinicaDTO>(`/EvaluacionGeneralMed/${dni}`); eg = data; } catch {}
        try { const { data } = await api.get<EvalGIDTO>(`/EvaluacionGI/${dni}`); gi = data; } catch {}
        try { const { data } = await api.get<EvalNutriDTO>(`/EvaluacionNutricion/${dni}`); nu = data; } catch {}

        // Construir DTO para PrediccionIA
        const dto: AnyRec = { ...dtoDefault };

        if (pac) {
          dto.edad = num(pac.edad, dto.edad);
          dto.sexo = String(pac.sexo ?? dto.sexo);
        }

        if (sv) {
          dto.peso = num(sv.peso, dto.peso);
          dto.talla = num(sv.talla, dto.talla);
          dto.presion_sistolica = num(sv.presion_sistolica, dto.presion_sistolica);
          dto.presion_diastolica = num(sv.presion_diastolica, dto.presion_diastolica);
          dto.frecuencia_cardiaca = num(sv.frecuencia_cardiaca, dto.frecuencia_cardiaca);
          dto.frecuencia_respiratoria = num(sv.frecuencia_respiratoria, dto.frecuencia_respiratoria);
          dto.temperatura = num(sv.temperatura, dto.temperatura);
          dto.saturacion_oxigeno = num(sv.saturacion_oxigeno, dto.saturacion_oxigeno);
          dto.imc = num(sv.imc, dto.imc);
          dto.glucosa_capilar = num(sv.glucosa_capilar, dto.glucosa_capilar);
          dto.variable_auxiliar = str(sv.variableAuxiliar ?? sv.variable_auxiliar, dto.variable_auxiliar);
        }

        if (eg) {
          dto.antecedente_uso_ains = yn(eg.antecedente_uso_ains, dto.antecedente_uso_ains);
          dto.alergias_conocidas = yn(eg.alergias_conocidas, dto.alergias_conocidas);
          dto.fatiga = yn(eg.fatiga, dto.fatiga);
          dto.antecedente_eda = yn(eg.antecedente_eda, dto.antecedente_eda);
          dto.antecedentes_diabetes_familiar = yn(eg.antecedentes_diabetes_familiar, dto.antecedentes_diabetes_familiar);
          dto.perdida_peso_no_intencional = yn(eg.perdida_peso_no_intencional, dto.perdida_peso_no_intencional);
          dto.fatiga_2 = yn(eg.fatiga_2, dto.fatiga_2);
          dto.nauseas = yn(eg.nauseas, dto.nauseas);
          dto.antecedente_tabaquismo = yn(eg.antecedente_tabaquismo, dto.antecedente_tabaquismo);
        }

        if (gi) {
          dto.duracion_sintomas_dias = num(gi.duracion_sintomas_dias, dto.duracion_sintomas_dias);
          dto.dolor_abdominal = yn(gi.dolor_abdominal, dto.dolor_abdominal);
          dto.zona_dolor_abdominal = str(gi.zona_dolor_abdominal, dto.zona_dolor_abdominal);
          dto.cambios_deposiciones = yn(gi.cambios_deposiciones, dto.cambios_deposiciones);
          dto.sangrado_digestivo = yn(gi.sangrado_digestivo, dto.sangrado_digestivo);
          dto.infecciones_recientes = yn(gi.infecciones_recientes, dto.infecciones_recientes);
          dto.perdida_apetito = yn(gi.perdida_apetito, dto.perdida_apetito);
          dto.vomitos = yn(gi.vomitos, dto.vomitos);
          dto.distension_abdominal = yn(gi.distension_abdominal, dto.distension_abdominal);
          dto.diarrea = yn(gi.diarrea, dto.diarrea);
          dto.reflujo_gastroesofagico = yn(gi.reflujo_gastroesofagico, dto.reflujo_gastroesofagico);
          dto.antecedente_gastritis = yn(gi.antecedente_gastritis, dto.antecedente_gastritis);
          dto.antecedente_ulcera = yn(gi.antecedente_ulcera, dto.antecedente_ulcera);
          dto.antecedente_colitis = yn(gi.antecedente_colitis, dto.antecedente_colitis);
        }

        if (nu) {
          dto.frecuencia_ultraprocesados = (nu.frecuencia_ultraprocesados ?? dto.frecuencia_ultraprocesados) as Freq;
          dto.cantidad_comidas_dia = num(nu.cantidad_comidas_dia, dto.cantidad_comidas_dia);
          dto.perdida_peso_nutricion = yn(nu.perdida_peso_nutricion, dto.perdida_peso_nutricion);
          dto.sintoma_deficiencia_nutricional = yn(nu.sintoma_deficiencia_nutricional, dto.sintoma_deficiencia_nutricional);
          dto.frutas_verduras = yn(nu.frutas_verduras, dto.frutas_verduras);
          dto.cantidadAguaDia = num(nu.cantidadAguaDia, dto.cantidadAguaDia);
        }

        // POST a PrediccionIA (tu controlador guarda y devuelve el resultado de la IA)
        const { data } = await api.post<PrediccionIAApiResponse>("/PrediccionIA", dto);
        const body = data.resultado_ia ?? (data as any);
        setResultado(body);
      } catch (e: any) {
        console.error("Diagnóstico error:", e?.response?.data || e.message);
        setError(
          e?.response?.data ??
          "No se pudo obtener la predicción. Verifica que el servicio de IA esté activo y la URL IAService:BaseUrl esté configurada."
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [dni, dtoDefault]);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Resultado de Predicción</h1>
      <p className="text-sm text-gray-500 mb-6">DNI: <span className="font-mono">{dni}</span></p>

      {loading && <div className="text-gray-600">Procesando IA…</div>}
      {error && <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded">{String(error)}</div>}

      {!loading && !error && resultado && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow p-5 space-y-3">
            <h2 className="text-xl font-semibold">Diagnóstico sugerido</h2>
            <div className="text-lg">{String(resultado?.diagnostico_final ?? "—")}</div>
            <div className="grid grid-cols-2 gap-4">
              <Info label="Diagnóstico Médico" value={resultado?.diagnostico_medico} />
              <Info label="Diagnóstico Gastro" value={resultado?.diagnostico_gastro} />
              <Info label="Diagnóstico Nutri" value={resultado?.diagnostico_nutri} />
              <Info label="Probabilidad" value={mostrarPorcentaje(resultado?.porcentaje)} />
            </div>
          </div>

          <details className="bg-gray-50 rounded-xl border p-4">
            <summary className="cursor-pointer font-medium">Ver detalle técnico (JSON IA)</summary>
            <pre className="mt-3 text-sm overflow-auto">
              {JSON.stringify(resultado, null, 2)}
            </pre>
          </details>

          <div className="flex gap-2">
            <button className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700" onClick={() => navigate(`/paciente-form`)}>
              Nuevo paciente
            </button>
            <button className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300" onClick={() => window.location.reload()}>
              Recalcular
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== Helpers ===== */
function num(v: any, def = 0) { const n = Number(v); return Number.isFinite(n) ? n : def; }
function str(v: any, def = "") { return (v ?? def)?.toString(); }
function yn(v: any, def: YesNo = "No"): YesNo {
  const s = String(v ?? "").toLowerCase();
  if (s === "si" || s === "sí" || s === "true") return "Si";
  if (s === "no" || s === "false") return "No";
  return def;
}
function mostrarPorcentaje(v: any) {
  if (v == null || v === "") return "—";
  const n = Number(v);
  if (!isFinite(n)) return String(v);
  const pct = n <= 1 ? n * 100 : n;
  return `${pct.toFixed(1)}%`;
}
function Info({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <div className="text-xs uppercase text-gray-500">{label}</div>
      <div className="text-base">{value ?? "—"}</div>
    </div>
  );
}
