import React from "react";
import { Link } from "react-router-dom";

export type RegistroStep =
  | "paciente"
  | "triaje"
  | "clinica"
  | "gi"
  | "nutri"
  | "diagnostico";

const STEPS: { key: RegistroStep; label: string; to?: (dni?: string) => string }[] = [
  { key: "paciente", label: "Registro paciente", to: (dni) => `/registro/paciente${dni ? `/${dni}` : ""}` },
  { key: "triaje", label: "Triaje", to: (dni) => `/registro/triaje/${dni ?? ""}` },
  { key: "clinica", label: "Evaluación Clínica", to: (dni) => `/registro/eval-clinica/${dni ?? ""}` },
  { key: "gi", label: "Evaluación GI", to: (dni) => `/registro/eval-gastro/${dni ?? ""}` },
  { key: "nutri", label: "Evaluación Nutrición", to: (dni) => `/registro/eval-nutri/${dni ?? ""}` },
  { key: "diagnostico", label: "Diagnóstico", to: (dni) => `/diagnostico/${dni ?? ""}` },
];

export default function RegistroSteps({
  current,
  dni,
  clickable = false,
}: {
  current: RegistroStep;
  dni?: string;
  clickable?: boolean;
}) {
  const currentIndex = STEPS.findIndex((s) => s.key === current);

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-6">
        <ul className="flex flex-wrap gap-8 text-sm py-3">
          {STEPS.map((s, i) => {
            const done = i < currentIndex;
            const active = i === currentIndex;
            const base = "flex items-center gap-2";
            const dot = `w-4 h-4 rounded-full inline-block ${
              active ? "bg-blue-600" : done ? "bg-blue-300" : "bg-gray-300"
            }`;
            const color = active
              ? "text-blue-700 font-semibold"
              : done
              ? "text-blue-600"
              : "text-gray-500";
            const label = (
              <span className={`${base} ${color}`}>
                <span className={dot} />
                {s.label}
              </span>
            );

            if (clickable && s.to) {
              return (
                <li key={s.key}>
                  <Link to={s.to(dni) ?? "#"} className="hover:opacity-90">
                    {label}
                  </Link>
                </li>
              );
            }
            return <li key={s.key}>{label}</li>;
          })}
        </ul>
      </div>
    </nav>
  );
}
