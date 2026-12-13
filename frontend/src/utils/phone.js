export const PHONE_ERROR =
  "Numéro de téléphone invalide. Exemple : 20 123 456 ou +216 20 123 456.";

// Numéro local : 8 chiffres, premier chiffre 2, 3, 4, 5, 7 ou 9
const LOCAL_PHONE = /^[2-579]\d{7}$/;

export function isValidTunisianPhone(value) {
  let raw = String(value || "").replace(/[\s.\-()]/g, "");

  if (raw.startsWith("+216")) {
    raw = raw.slice(4);
  } else if (raw.startsWith("00216")) {
    raw = raw.slice(5);
  } else if (raw.startsWith("216") && raw.length === 11) {
    raw = raw.slice(3);
  }

  return LOCAL_PHONE.test(raw);
}