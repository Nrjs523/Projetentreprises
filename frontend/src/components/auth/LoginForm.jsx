
import { useState } from "react";
import FormField from "../common/FormField";
import AlertMessage from "../common/AlertMessage";
import { loginProfessional } from "../../services/authService";
import { extractMessage } from "../../services/http";

function LoginForm({ onOtpRequired }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      // Vérification de l'email et du mot de passe
      const { ok, data } = await loginProfessional(
        email.trim(),
        password
      );

      if (!ok) {
        setMessage(
          extractMessage(data, "Erreur lors de la connexion.")
        );
        return;
      }

      // Si le serveur demande un OTP
      if (data.requires_otp === true) {
        onOtpRequired(data.email || email.trim());
        return;
      }

      setMessage(
        "Réponse inattendue du serveur : OTP non demandé."
      );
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
    <form className="professional-login-form" onSubmit={handleSubmit}>
      <div className="login-form-group">
        <FormField
          id="email"
          label="Adresse email"
          type="email"
          placeholder="exemple@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="login-form-group">
        <FormField
          id="password"
          label="Mot de passe"
          type="password"
          placeholder="Votre mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <AlertMessage
        message={message}
        className="login-message error"
      />

      <button
        type="submit"
        className="login-submit"
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="login-spinner"></span>
            Vérification...
          </>
        ) : (
          "Se connecter"
        )}
      </button>
    </form>
  );
}

export default LoginForm;
