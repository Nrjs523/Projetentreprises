
import { post, get } from "./http";

// ==========================================
// INSCRIPTION PROFESSIONNELLE (US1)
// ==========================================

// Demander l'envoi du code OTP
export const sendRegisterOtp = (email, phone) =>
  post("/register/send-otp/", { email, phone });

// Vérifier le code OTP d'inscription
export const verifyRegisterOtp = (email, otp) =>
  post("/register/verify-otp/", { email, otp });

// Créer le compte professionnel avec le document
export function registerProfessional(formData, document) {
  const body = new FormData();

  Object.entries(formData).forEach(([key, value]) => {
    body.append(key, value);
  });

  body.append("verification_document", document);

  return post("/register/professional/", body);
}
// Créer le compte client (après vérification de l'email par OTP)
export const registerClient = (formData) =>
  post("/register/client/", formData);

// Connexion client : email + mot de passe
export const loginClient = (email, password) =>
  post("/login/client/", { email, password });


// ==========================================
// CONNEXION PROFESSIONNELLE (US2)
// ==========================================

// Vérifier les identifiants professionnels
export const loginProfessional = (email, password) =>
  post("/login/professional/", { email, password });

// Vérifier le code OTP de connexion
export const verifyLoginOtp = (email, otp) =>
  post("/login/professional/verify-otp/", { email, otp });

// ==========================================
// GESTION DE LA SESSION
// ==========================================

// Enregistrer les informations de connexion
export function saveSession({ access, refresh, user }) {
  if (!access || !refresh || !user) {
    throw new Error("Données de session invalides.");
  }

  sessionStorage.setItem("access", access);
  sessionStorage.setItem("refresh", refresh);
  sessionStorage.setItem("user", JSON.stringify(user));
}

// Récupérer l'utilisateur connecté
export function getStoredUser() {
  try {
    const user = sessionStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Erreur de lecture de la session :", error);
    return null;
  }
}

// Récupérer le token JWT
export const getAccessToken = () =>
  sessionStorage.getItem("access");

// Récupérer le refresh token
export const getRefreshToken = () =>
  sessionStorage.getItem("refresh");

// Vérifier si une session existe
export const isAuthenticated = () =>
  Boolean(getAccessToken() && getStoredUser());

// Supprimer la session
export function clearSession() {
  sessionStorage.removeItem("access");
  sessionStorage.removeItem("refresh");
  sessionStorage.removeItem("user");
}

// ==========================================
// CONNEXION ADMINISTRATEUR (US28)
// ==========================================

export const loginAdmin = (email, password) =>
  post("/login/admin/", { email, password });

// ==========================================
// ADMINISTRATION (US29)
// ==========================================

// Récupérer les entreprises en attente de validation
export const getPendingCompanies = () =>
  get("/admin/pending-companies/", {
    token: getAccessToken(),
  });

// Accepter une demande d'entreprise (US30)
export const approveCompany = (companyId) =>
  post(
    `/admin/companies/${companyId}/approve/`,
    {},
    { token: getAccessToken() }
  );

// Refuser une demande d'entreprise (US31)
export const rejectCompany = (companyId) =>
  post(
    `/admin/companies/${companyId}/reject/`,
    {},
    { token: getAccessToken() }
  );
