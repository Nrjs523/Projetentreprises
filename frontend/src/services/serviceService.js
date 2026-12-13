
import { get, post, put, del } from "./http";
import { getAccessToken } from "./authService";

// Récupérer les services de l'entreprise connectée
export const getServices = () =>
  get("/services/", {
    token: getAccessToken(),
  });

// Ajouter un service
export const createService = (serviceData) =>
  post("/services/", serviceData, {
    token: getAccessToken(),
  });

// Modifier un service
export const updateService = (serviceId, serviceData) =>
  put(`/services/${serviceId}/`, serviceData, {
    token: getAccessToken(),
  });

// Supprimer un service
export const deleteService = (serviceId) =>
  del(`/services/${serviceId}/`, {
    token: getAccessToken(),
  });
