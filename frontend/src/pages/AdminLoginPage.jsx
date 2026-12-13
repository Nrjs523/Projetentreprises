import { useState } from "react";

import FormField from "../components/common/FormField";
import AlertMessage from "../components/common/AlertMessage";
import RoleSwitch from "../components/auth/RoleSwitch";

import { loginAdmin, saveSession } from "../services/authService";
import { extractMessage } from "../services/http";

function AdminLoginPage({ onLoginSuccess, goTo }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { ok, data } = await loginAdmin(email.trim(), password);

      if (!ok) {
        setMessage(
          extractMessage(data, "Erreur de connexion administrateur.")
        );
        return;
      }

      saveSession(data);
      onLoginSuccess(data.user);
    } catch (error) {
      console.error(error);
      setMessage("Impossible de contacter le serveur Django.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page admin-login-page">
      <div className="login-card admin-login-card">
        <RoleSwitch
          active="admin"
          withAdmin
          onChange={(role) =>
            goTo(role === "professional" ? "connexion" : "connexion-client")
          }
        />

        <div className="login-header">
          <div className="admin-login-icon">🛡️</div>
          <h1>
            RendezVous<span>Pro</span>
          </h1>
          <h2>Connexion Administrateur</h2>
          <p>
            Accédez à votre espace de gestion
            et gérez les comptes professionnels.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <FormField
              id="admin-email"
              label="Adresse email"
              type="email"
              placeholder="admin@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login-form-group">
            <FormField
              id="admin-password"
              label="Mot de passe"
              type="password"
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <AlertMessage message={message} className="login-message error" />

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? "Vérification..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLoginPage;