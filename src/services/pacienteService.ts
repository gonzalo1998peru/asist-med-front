import api from "./api";

// Tipos para Paciente
export interface Paciente {
  dni: string; // 8 caracteres
  edad: number; // 0 a 110
  sexo: "M" | "F"; // Solo M o F
  telefono?: string | null;   // 🔵 nuevo
  direccion?: string | null;  // 🔵 nuevo
}

// Registrar nuevo paciente
export async function registrarPaciente(data: Paciente) {
const res = await api.post("/Paciente", data);
return res.data;
}

// Obtener paciente por DNI
export async function obtenerPaciente(dni: string) {
const res = await api.get(`/Paciente/${dni}`);
return res.data as Paciente;
}

// Actualizar paciente (DNI no cambia)
export async function actualizarPaciente(dni: string, data: Paciente) {
const res = await api.put(`/Paciente/${dni}`, data);
return res.data;
}
