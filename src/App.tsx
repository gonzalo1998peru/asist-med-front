// src/App.tsx
import "./index.css";
import { Routes, Route } from "react-router-dom";

import HomeLanding from "./pages/HomeLanding";
import Login from "./pages/Login";

import PacienteForm from "./pages/PacienteForm";
import TriajeForm from "./pages/TriajeForm";
import EvalClinicaForm from "./pages/EvalClinicaForm";
import EvalGastroForm from "./pages/EvalGastroForm";
import EvalNutriForm from "./pages/EvalNutriForm";
import DiagnosticoPage from "./pages/DiagnosticoPage";
import RegistrarMedico from "./pages/RegistrarMedico";
import PrediccionesIA from "./pages/PrediccionesIA";

import ProtectedRoute from "./shared/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      {/* PÚBLICAS */}
      <Route path="/login" element={<Login />} />
      

      {/* PROTEGIDAS */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomeLanding />} />
        <Route path="/paciente-form" element={<PacienteForm />} />
        <Route path="/registro/triaje/:dni" element={<TriajeForm />} />
        <Route path="/registro/eval-clinica/:dni" element={<EvalClinicaForm />} />
        <Route path="/registro/eval-gastro/:dni" element={<EvalGastroForm />} />
        <Route path="/registro/eval-nutri/:dni" element={<EvalNutriForm />} />
        <Route path="/diagnostico/:dni" element={<DiagnosticoPage />} />
        <Route path="/registrar-medico" element={<RegistrarMedico />} />
        <Route path="/predicciones" element={<PrediccionesIA />} />

      </Route>

      {/* Fallback */}
      <Route path="*" element={<Login />} />
    </Routes>
  );
}
