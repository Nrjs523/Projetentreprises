
// Adresse de l'API Django
// Configurable depuis frontend/.env avec VITE_API_URL

const DEFAULT_API_URL = "http://127.0.0.1:8000/api";

export const API_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");
