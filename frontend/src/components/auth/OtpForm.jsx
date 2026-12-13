
import { useState } from "react";
import AlertMessage from "../common/AlertMessage";
import {
  verifyRegisterOtp,
  verifyLoginOtp,
  registerProfessional,
  registerClient,
  saveSession,
} from "../../services/authService";
import { extractMessage } from "../../services/http";

function OtpForm({
  email,
  purpose,
  registrationData,
  onLoginSuccess,
  onRegisterSuccess,
}) {
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState({
    text: "",
    type: "error",
  });
  const [loading, setLoading] = useState(false);

  const showError = (text) => {
    setMessage({
          text:
            registrationData.role === "client"
              ? "Compte créé avec succès ! Vous pouvez maintenant vous connecter."
              : "Compte créé avec succès ! Votre dossier est en attente de validation.",
          type: "success",
        });
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);

    setOtp(value);

    if (message.text) {
      setMessage({ text: "", type: "error" });
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    setMessage({ text: "", type: "error" });

    if (!/^\d{6}$/.test(otp)) {
      showError("Veuillez saisir un code OTP de 6 chiffres.");
      return;
    }

    setLoading(true);

    try {
      // ---------- Inscription ----------
      if (purpose === "register") {
        const check = await verifyRegisterOtp(email.trim(), otp);

        if (!check.ok) {
          showError(
            extractMessage(check.data, "Code OTP invalide.")
          );
          return;
        }

        const created =
          registrationData.role === "client"
            ? await registerClient(registrationData.formData)
            : await registerProfessional(
                registrationData.formData,
                registrationData.document
              );

        if (!created.ok) {
          showError(
            extractMessage(
              created.data,
              "Erreur lors de la création du compte."
            )
          );
          return;
        }

        setMessage({
          text: "Compte créé avec succès ! Votre dossier est en attente de validation.",
          type: "success",
        });

        setTimeout(onRegisterSuccess, 1800);
        return;
      }

      // ---------- Connexion ----------
      const result = await verifyLoginOtp(email.trim(), otp);

      if (!result.ok) {
        showError(
          extractMessage(result.data, "Code OTP invalide.")
        );
        return;
      }

      saveSession(result.data);
      onLoginSuccess(result.data.user);

    } catch (error) {
      console.error(error);
      showError("Impossible de contacter le serveur Django.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="professional-otp-form"
      onSubmit={handleVerify}
    >
      <div className="otp-input-group">
        <label htmlFor="otp">
          Code de vérification
        </label>

        <input
          id="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength="6"
          placeholder="000000"
          value={otp}
          onChange={handleOtpChange}
          required
          disabled={loading}
        />

        <p className="otp-input-hint">
          Saisissez les 6 chiffres reçus par email.
        </p>
      </div>

      <AlertMessage
        message={message.text}
        className={`otp-message ${message.type}`}
      />

      <button
        type="submit"
        className="otp-submit"
        disabled={loading || otp.length !== 6}
      >
        {loading ? "Vérification..." : "Vérifier le code"}
      </button>
    </form>
  );
}

export default OtpForm;
