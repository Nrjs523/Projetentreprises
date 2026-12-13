import { useState } from "react";
import FormField from "../common/FormField";
import AlertMessage from "../common/AlertMessage";
import { sendRegisterOtp } from "../../services/authService";
import { extractMessage } from "../../services/http";
import { isValidTunisianPhone, PHONE_ERROR } from "../../utils/phone";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo

function RegisterForm({ onOtpRequired }) {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    company_name: "",
    sector: "",
    city: "Sfax",
    description: "",
    email: "",
    phone: "",
    password: "",
  });

  const [document, setDocument] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleDocumentChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    setMessage("");

    if (selectedFile && selectedFile.size > MAX_FILE_SIZE) {
      setDocument(null);
      e.target.value = "";
      setMessage("Le document ne doit pas dépasser 5 Mo.");
      return;
    }

    setDocument(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
        if (!isValidTunisianPhone(formData.phone)) {
      setMessage(PHONE_ERROR);
      return;
    }

    if (!document) {
      setMessage("Veuillez sélectionner un document.");
      return;
    }

    if (document.size > MAX_FILE_SIZE) {
      setMessage("Le document ne doit pas dépasser 5 Mo.");
      return;
    }

    try {
      setLoading(true);

      const email = formData.email.trim();

      // Étape 1 : demander l'envoi du code OTP
      const { ok, data } = await sendRegisterOtp(email, formData.phone);

      if (!ok) {
        setMessage(extractMessage(data));
        return;
      }

      // Étape 2 : transmettre les données à la page OTP
      onOtpRequired({
        formData: {
          ...formData,
          email,
        },
        document,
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
        <h3>Informations personnelles</h3>

        <div className="form-row">
          <div>
            <FormField
              label="Prénom"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <FormField
              label="Nom"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <FormField
          label="Adresse email"
          type="email"
          name="email"
          placeholder="exemple@email.com"
          value={formData.email}
          onChange={handleChange}
          required
        />
                <FormField
          id="phone"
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
          label="Mot de passe"
          type="password"
          name="password"
          placeholder="Minimum 8 caractères"
          value={formData.password}
          onChange={handleChange}
          minLength="8"
          required
        />
      </div>

      <div className="register-form-section">
        <h3>Informations professionnelles</h3>

        <FormField
          label="Nom de l'entreprise"
          name="company_name"
          placeholder="Nom de votre entreprise"
          value={formData.company_name}
          onChange={handleChange}
          required
        />

        <FormField
          label="Secteur d'activité"
          name="sector"
          placeholder="Exemple : Santé, Beauté, Conseil..."
          value={formData.sector}
          onChange={handleChange}
          required
        />

        <FormField
          label="Ville"
          name="city"
          value={formData.city}
          onChange={handleChange}
        />

        <div className="form-field">
          <label htmlFor="description">Description de votre activité</label>

          <textarea
            id="description"
            name="description"
            className="form-field-input"
            rows="4"
            maxLength="500"
            placeholder="Présentez votre activité en quelques phrases (visible sur la page d'accueil)"
            value={formData.description}
            onChange={handleChange}
          />

          <small className="field-hint">
            {formData.description.length}/500 caractères
          </small>
        </div>
      </div>

      <div className="register-form-section document-section">
        <h3>Document de vérification</h3>

        <p className="document-description">
          Veuillez joindre un document permettant de vérifier
          votre activité professionnelle.
        </p>

        <div className="register-file-wrapper">
          <FormField
            label="Document (PDF, JPG ou PNG - 5 Mo maximum)"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleDocumentChange}
            required
          />

          {document && (
            <div className="selected-file">
              <span>📎</span>
              <span>{document.name}</span>
              <span className="file-size">
                {(document.size / (1024 * 1024)).toFixed(2)} Mo
              </span>
            </div>
          )}
        </div>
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

      <p className="register-security-note">
        🔒 Vos informations sont utilisées uniquement pour
        la vérification de votre compte professionnel.
      </p>
    </form>
  );
}

export default RegisterForm;