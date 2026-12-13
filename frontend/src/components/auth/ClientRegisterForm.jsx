import { useState } from "react";
import FormField from "../common/FormField";
import AlertMessage from "../common/AlertMessage";
import { sendRegisterOtp } from "../../services/authService";
import { extractMessage } from "../../services/http";
import { isValidTunisianPhone, PHONE_ERROR } from "../../utils/phone";

function ClientRegisterForm({ onOtpRequired }) {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!isValidTunisianPhone(formData.phone)) {
      setMessage(PHONE_ERROR);
      return;
    }

    if (formData.password !== confirmPassword) {
      setMessage("Les deux mots de passe ne sont pas identiques.");
      return;
    }

    try {
      setLoading(true);

      const email = formData.email.trim();

      // Étape 1 : demander l'envoi du code OTP par email
      const { ok, data } = await sendRegisterOtp(email, formData.phone);

      if (!ok) {
        setMessage(extractMessage(data));
        return;
      }

      // Étape 2 : la page OTP créera le compte après vérification
      onOtpRequired({
        role: "client",
        formData: {
          ...formData,
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          email,
        },
      });
    } catch (error) {
      console.error(error);

      setMessage(
        "Impossible de contacter le serveur. Vérifiez que Django est démarré."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="professional-register-form"
      onSubmit={handleSubmit}
    >
      <div className="register-form-section">
        <h3>Vos informations</h3>

        <div className="form-row">
          <FormField
            id="client-first-name"
            label="Prénom"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            required
          />

          <FormField
            id="client-last-name"
            label="Nom"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            required
          />
        </div>

        <FormField
          id="client-email"
          label="Adresse email"
          type="email"
          name="email"
          placeholder="exemple@email.com"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <FormField
          id="client-phone"
          label="Numéro de téléphone"
          type="tel"
          name="phone"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Ex : 20 123 456"
          hint="Numéro tunisien (8 chiffres, +216 facultatif)"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <FormField
          id="client-password"
          label="Mot de passe"
          type="password"
          name="password"
          placeholder="Minimum 8 caractères"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          minLength="8"
          required
        />

        <FormField
          id="client-confirm-password"
          label="Confirmer le mot de passe"
          type="password"
          placeholder="Retapez votre mot de passe"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength="8"
          required
        />
      </div>

      <AlertMessage
        message={message}
        className="form-message"
      />

      <button
        type="submit"
        className="register-btn submit-btn"
        disabled={loading}
      >
        {loading ? "Envoi du code OTP..." : "Continuer"}
      </button>
    </form>
  );
}

export default ClientRegisterForm;