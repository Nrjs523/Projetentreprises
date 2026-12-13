import RoleSwitch from "../components/auth/RoleSwitch";
import ClientLoginForm from "../components/auth/ClientLoginForm";

function ClientLoginPage({ goTo, onLoginSuccess }) {
  return (
    <div className="login-page professional-login-page">
      <div className="login-card professional-login-card">
        <RoleSwitch
          active="client"
          withAdmin
          onChange={(role) =>
            goTo(role === "admin" ? "admin-login" : "connexion")
          }
        />

        <div className="login-header">
          <div className="professional-login-icon">👤</div>
          <h1>
            RendezVous<span>Pro</span>
          </h1>
          <h2>Connexion Client</h2>
          <p>Connectez-vous à votre espace client.</p>
        </div>

        <ClientLoginForm onLoginSuccess={onLoginSuccess} />

        <div className="login-footer">
          <p>Vous n'avez pas encore de compte ?</p>
          <button type="button" onClick={() => goTo("inscription-client")}>
            S'inscrire
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClientLoginPage;