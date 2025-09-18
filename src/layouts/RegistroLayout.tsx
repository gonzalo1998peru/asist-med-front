import React from "react";
import AppHeader from "../components/AppHeader";
import RegistroSteps from "../components/RegistroSteps";
import type { RegistroStep } from "../components/RegistroSteps";

type Props = {
  step: RegistroStep;     // paso actual: "paciente" | "triaje" | "clinica" | "gi" | "nutri" | "diagnostico"
  dni?: string;           // para que la barra de pasos pueda enlazar con el mismo DNI
  title: string;          // título de la tarjeta (ej. "Evaluación Nutricional")
  rightNode?: React.ReactNode;   // ej: checkbox "Validar paciente"
  clickableSteps?: boolean;      // permitir navegar haciendo click en pasos (default: false)
  children: React.ReactNode;     // el formulario/página
};

export default function RegistroLayout({
  step,
  dni,
  title,
  rightNode,
  clickableSteps = false,
  children,
}: Props) {
  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      {/* Header superior con logo */}
      <AppHeader />

      {/* Barra de pasos con el paso actual pintado */}
      <RegistroSteps current={step} dni={dni} clickable={clickableSteps} />

      {/* Contenedor principal */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="px-6 py-5 border-b flex items-center justify-between">
            <h2 className="text-xl font-bold">{title}</h2>
            {rightNode}
          </div>

          <div className="px-6 py-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
