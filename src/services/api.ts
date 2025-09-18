import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL + "/api",
});

// ✅ Auth header
api.interceptors.request.use((config) => {
  const t = localStorage.getItem("token");
  if (t) {
    config.headers = {
      ...(config.headers ?? {}),
      Authorization: `Bearer ${t}`,
    };
  }
  return config;
});

// ✅ Alias de rutas (corregido)
api.interceptors.request.use((config) => {
  if (!config.url) return config;

  let url = config.url;

  // Si alguien llama EvaluacionClinica, redirigimos al nombre real del backend
  url = url.replace(/^\/?Evaluacion[_-]?Clinica\b/i, "/EvaluacionGeneralMed");

  // Si alguien llama SintomasDigestivos, redirigimos al nombre real del backend
  url = url.replace(/^\/?SintomasDigestivos\b/i, "/EvaluacionGI");

  config.url = url;
  return config;
});

export default api;
