
import { API_URL } from "../config/api";
import { clearSession } from "./authService";
// Transformer les erreurs Django / DRF en messages lisibles
export function extractMessage(
  data,
  fallback = "Une erreur est survenue."
) {
  if (!data) return fallback;

  if (typeof data === "string") return data;

  if (data.message) return data.message;
  if (data.detail) return data.detail;
  if (data.error) return data.error;

  const first = Object.values(data)[0];

  if (Array.isArray(first)) {
    return first[0] || fallback;
  }

  if (typeof first === "string") {
    return first;
  }

  return fallback;
}

// Lire une réponse HTTP
async function readResponse(response) {
  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    return response.json().catch(() => ({}));
  }

  return response.text().catch(() => "");
}

// Fonction HTTP générique
async function request(method, path, body, { token } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};

  if (body !== undefined && !isForm) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body !== undefined) {
    options.body = isForm ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, options);
    if (response.status === 401 && token) {
  clearSession();
  window.location.reload();
}
    const data = await readResponse(response);

    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch (error) {
    console.error(`Erreur ${method} :`, error);

    return {
      ok: false,
      status: 0,
      data: {
        message:
          "Impossible de contacter le serveur. Vérifiez votre connexion et le démarrage de Django.",
      },
    };
  }
}

// GET
export const get = (path, options = {}) =>
  request("GET", path, undefined, options);

// POST
export const post = (path, body, options = {}) =>
  request("POST", path, body, options);

// PUT
export const put = (path, body, options = {}) =>
  request("PUT", path, body, options);

// PATCH
export const patch = (path, body, options = {}) =>
  request("PATCH", path, body, options);

// DELETE
export const del = (path, options = {}) =>
  request("DELETE", path, undefined, options);
