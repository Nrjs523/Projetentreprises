import { get } from "./http";

// Liste des entreprises validées (cartes de l'accueil)
export const getPublicCompanies = () => get("/companies/public/");

// Une entreprise validée + tous ses services
export const getPublicCompany = (companyId) =>
  get(`/companies/${companyId}/public/`); 