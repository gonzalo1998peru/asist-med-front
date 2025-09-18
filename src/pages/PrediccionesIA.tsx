import { useEffect, useMemo, useState } from "react";
import HeaderPrincipal from "../components/HeaderPrincipal";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ──────────────────────────────────────────────────────────────────────────────
// Tipos
// ──────────────────────────────────────────────────────────────────────────────
export type Periodo = "semana" | "mes" | "anio";

interface KpisPrediccion {
  totalPredicciones: number;
  porcentajeRiesgoAlto: number; // 0..100
  diagnosticoMasComun: string;
}

interface PrediccionPorEnfermedad {
  enfermedad: string;
  cantidad: number;
}

interface DistribucionRiesgoItem {
  nivel: "Bajo" | "Medio" | "Alto";
  porcentaje: number; // 0..100
}

interface PrediccionesResponse {
  kpis: KpisPrediccion;
  porEnfermedad: PrediccionPorEnfermedad[];
  distribucionRiesgo: DistribucionRiesgoItem[];
}

// Detalles para modales (HU 2 y HU 3)
interface DetalleEnfermedadResponse {
  enfermedad: string;
  cantidadCasos: number;
  porcentajeRiesgo: {
    Bajo: number;
    Medio: number;
    Alto: number;
  };
}

interface DetalleRiesgoResponse {
  nivel: "Bajo" | "Medio" | "Alto";
  cantidadPacientes: number;
  enfermedadesFrecuentes: { enfermedad: string; casos: number }[];
}

// ──────────────────────────────────────────────────────────────────────────────
// Helper para colores (coincide con mockup)
// ──────────────────────────────────────────────────────────────────────────────
const COLORS = {
  Bajo: "#22c55e", // verde
  Medio: "#f59e0b", // amarillo
  Alto: "#ef4444", // rojo
  Barra: "#2563eb", // azul
};

// ──────────────────────────────────────────────────────────────────────────────
// Adaptador a tu API
// ──────────────────────────────────────────────────────────────────────────────
/**
 * Cambia BASE_URL si tu backend usa otro host/puerto.
 * De preferencia coloca este valor en un .env y usa import.meta.env.
 */
const BASE_URL = "http://localhost:5131"; // AsistMedAPI

async function fetchPredicciones(periodo: Periodo): Promise<PrediccionesResponse> {
  // Endpoint sugerido: GET /api/predicciones/resumen?periodo=semana|mes|anio
  const url = `${BASE_URL}/api/predicciones/resumen?periodo=${periodo}`;
  const r = await fetch(url, { credentials: "include" });
  if (!r.ok) throw new Error("No se pudo obtener predicciones");
  return r.json();
}

async function fetchDetalleEnfermedad(
  periodo: Periodo,
  enfermedad: string
): Promise<DetalleEnfermedadResponse> {
  // Endpoint sugerido: GET /api/predicciones/detalle-enfermedad?periodo=...&enfermedad=...
  const url = `${BASE_URL}/api/predicciones/detalle-enfermedad?periodo=${periodo}&enfermedad=${encodeURIComponent(
    enfermedad
  )}`;
  const r = await fetch(url, { credentials: "include" });
  if (!r.ok) throw new Error("No se pudo obtener el detalle de la enfermedad");
  return r.json();
}

async function fetchDetalleRiesgo(
  periodo: Periodo,
  nivel: "Bajo" | "Medio" | "Alto"
): Promise<DetalleRiesgoResponse> {
  // Endpoint sugerido: GET /api/predicciones/detalle-riesgo?periodo=...&nivel=...
  const url = `${BASE_URL}/api/predicciones/detalle-riesgo?periodo=${periodo}&nivel=${nivel}`;
  const r = await fetch(url, { credentials: "include" });
  if (!r.ok) throw new Error("No se pudo obtener el detalle por nivel de riesgo");
  return r.json();
}

// ──────────────────────────────────────────────────────────────────────────────
// Componente principal
// ──────────────────────────────────────────────────────────────────────────────
export default function PrediccionesIA() {
  const [periodo, setPeriodo] = useState<Periodo>("semana");
  const [resumen, setResumen] = useState<PrediccionesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estado para modales de detalle
  const [detalleEnf, setDetalleEnf] = useState<DetalleEnfermedadResponse | null>(
    null
  );
  const [detalleRiesgo, setDetalleRiesgo] = useState<DetalleRiesgoResponse | null>(
    null
  );

  // Carga inicial y cada vez que cambie el periodo (HU 1)
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setError(null);

    fetchPredicciones(periodo)
      .then((data) => {
        if (!isCancelled) setResumen(data);
      })
      .catch(() => {
        // Fallback con datos de ejemplo para que la vista no "rompa"
        if (!isCancelled)
          setResumen({
            kpis: {
              totalPredicciones: 45,
              porcentajeRiesgoAlto: 13,
              diagnosticoMasComun: "Gastritis",
            },
            porEnfermedad: [
              { enfermedad: "Gastritis", cantidad: 4 },
              { enfermedad: "Dispepsia", cantidad: 3.4 },
              { enfermedad: "ERGE", cantidad: 2.8 },
              { enfermedad: "Esofagitis", cantidad: 2 },
            ],
            distribucionRiesgo: [
              { nivel: "Bajo", porcentaje: 40 },
              { nivel: "Medio", porcentaje: 40 },
              { nivel: "Alto", porcentaje: 30 },
            ],
          });
      })
      .finally(() => !isCancelled && setLoading(false));

    return () => {
      isCancelled = true;
    };
  }, [periodo]);

  const riesgoPieData = useMemo(() => {
    if (!resumen) return [] as { name: string; value: number }[];
    return resumen.distribucionRiesgo.map((d) => ({ name: d.nivel, value: d.porcentaje }));
  }, [resumen]);

  return (
    <>
      {/* Header en la parte superior */}
      <HeaderPrincipal nombreVisible={localStorage.getItem("nombreUsuario") || "Usuario"} />


      {/* Contenido de la vista */}
      <div className="p-4 sm:p-6 md:p-8 space-y-6">
        {/* Encabezado y filtro */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl md:text-4xl font-semibold">Predicciones IA</h1>
          <PeriodoFilter value={periodo} onChange={setPeriodo} />
        </div>

        {/* KPIs */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardStat title="Predicciones realizadas">
            {loading ? "…" : resumen?.kpis.totalPredicciones ?? "–"}
          </CardStat>
          <CardStat title="Riesgo alto">
            {loading ? "…" : `${resumen?.kpis.porcentajeRiesgoAlto ?? 0} %`}
          </CardStat>
          <CardStat title="Diagnósticos más comunes">
            {loading ? "…" : resumen?.kpis.diagnosticoMasComun ?? "–"}
          </CardStat>
          <CardStat title="Evolución de riesgos">{tituloPeriodo(periodo)}</CardStat>
        </section>

        {/* Gráficos */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Predicciones por enfermedad – HU 2 (click en barra) */}
          <div className="rounded-2xl border bg-white/5 p-4">
            <h2 className="text-xl font-semibold mb-3">Predicciones por enfermedad</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resumen?.porEnfermedad ?? []}>
                  <XAxis dataKey="enfermedad" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(v: number) => [v, "Casos"]} />
                  <Bar
                    dataKey="cantidad"
                    fill={COLORS.Barra}
                    radius={[6, 6, 0, 0]}
                    onClick={(data) => handleClickBarra(data, periodo, setDetalleEnf)}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Distribución de riesgos – HU 3 (click en porción) */}
          <div className="rounded-2xl border bg-white/5 p-4">
            <h2 className="text-xl font-semibold mb-3">Distribución de riesgos</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riesgoPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={90}
                    onClick={(data) => handleClickPie(data, periodo, setDetalleRiesgo)}
                  >
                    {riesgoPieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.name === "Bajo"
                            ? COLORS.Bajo
                            : entry.name === "Medio"
                            ? COLORS.Medio
                            : COLORS.Alto
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${v}%`, ""]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-6 justify-center mt-2 text-sm opacity-80">
              <LegendDot color={COLORS.Bajo} label="Bajo" />
              <LegendDot color={COLORS.Medio} label="Medio" />
              <LegendDot color={COLORS.Alto} label="Alto" />
            </div>
          </div>
        </section>

        {/* Modales de detalle */}
        {detalleEnf && (
          <Modal onClose={() => setDetalleEnf(null)}>
            <h3 className="text-lg font-semibold mb-2">
              Detalle – {detalleEnf.enfermedad}
            </h3>
            <p className="mb-4 text-sm opacity-80">
              Periodo: {tituloPeriodo(periodo)} • Casos: {detalleEnf.cantidadCasos}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {(["Bajo", "Medio", "Alto"] as const).map((n) => (
                <div
                  key={n}
                  className="rounded-xl border p-3 flex flex-col items-center gap-1"
                >
                  <span className="text-sm opacity-75">{n}</span>
                  <span className="text-2xl font-semibold">
                    {detalleEnf.porcentajeRiesgo[n]}%
                  </span>
                </div>
              ))}
            </div>
          </Modal>
        )}

        {detalleRiesgo && (
          <Modal onClose={() => setDetalleRiesgo(null)}>
            <h3 className="text-lg font-semibold mb-2">
              Casos – Riesgo {detalleRiesgo.nivel}
            </h3>
            <p className="mb-2 text-sm opacity-80">
              Periodo: {tituloPeriodo(periodo)} • Pacientes: {detalleRiesgo.cantidadPacientes}
            </p>
            <table className="w-full text-sm border-separate border-spacing-y-2">
              <thead>
                <tr className="text-left opacity-70">
                  <th className="px-2">Enfermedad</th>
                  <th className="px-2">Casos</th>
                </tr>
              </thead>
              <tbody>
                {detalleRiesgo.enfermedadesFrecuentes.map((e, i) => (
                  <tr key={i} className="bg-white/5 rounded-xl">
                    <td className="px-2 py-1">{e.enfermedad}</td>
                    <td className="px-2 py-1">{e.casos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Modal>
        )}

        {error && (
          <div className="text-red-500 text-sm">Ocurrió un error: {error}</div>
        )}
      </div>
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// UI Helpers
// ──────────────────────────────────────────────────────────────────────────────
function CardStat({ title, children }: { title: string; children: any }) {
  return (
    <div className="rounded-2xl border bg-white/5 p-4">
      <div className="text-sm opacity-70 mb-2">{title}</div>
      <div className="text-4xl font-semibold">{children}</div>
    </div>
  );
}

function PeriodoFilter({
  value,
  onChange,
}: {
  value: Periodo;
  onChange: (p: Periodo) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {([
        { id: "semana", label: "Semana" },
        { id: "mes", label: "Mes" },
        { id: "anio", label: "Año" },
      ] as const).map((p) => (
        <button
          key={p.id}
          onClick={() => onChange(p.id)}
          className={
            "px-4 py-2 rounded-xl border text-sm transition " +
            (value === p.id ? "bg-blue-600 text-white" : "hover:bg-white/10")
          }
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-block w-3 h-3 rounded-full" style={{ background: color }} />
      <span>{label}</span>
    </div>
  );
}

function Modal({ children, onClose }: { children: any; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white text-black rounded-2xl p-5 w-[90vw] max-w-xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 text-sm opacity-60 hover:opacity-100"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Event handlers (separados para mantener la lógica limpia)
// ──────────────────────────────────────────────────────────────────────────────
async function handleClickBarra(
  data: any,
  periodo: Periodo,
  setDetalle: (d: DetalleEnfermedadResponse | null) => void
) {
  const enf: string | undefined =
    data?.activePayload?.[0]?.payload?.enfermedad ?? data?.payload?.enfermedad;
  if (!enf) return;
  try {
    const detalle = await fetchDetalleEnfermedad(periodo, enf);
    setDetalle(detalle);
  } catch (e) {
    // fallback simple
    setDetalle({
      enfermedad: enf,
      cantidadCasos: Math.round(data?.payload?.cantidad ?? 0),
      porcentajeRiesgo: { Bajo: 40, Medio: 35, Alto: 25 },
    });
  }
}

async function handleClickPie(
  data: any,
  periodo: Periodo,
  setDetalle: (d: DetalleRiesgoResponse | null) => void
) {
  const nivel = (data?.payload?.name ?? "") as "Bajo" | "Medio" | "Alto";
  if (!nivel) return;
  try {
    const detalle = await fetchDetalleRiesgo(periodo, nivel);
    setDetalle(detalle);
  } catch (e) {
    // fallback simple
    setDetalle({
      nivel,
      cantidadPacientes: 12,
      enfermedadesFrecuentes: [
        { enfermedad: "Gastritis", casos: 5 },
        { enfermedad: "Dispepsia", casos: 4 },
        { enfermedad: "ERGE", casos: 3 },
      ],
    });
  }
}

function tituloPeriodo(p: Periodo) {
  return p === "semana" ? "Semana" : p === "mes" ? "Mes" : "Año";
}
