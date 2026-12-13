import LoginForm from "../components/auth/LoginForm";
import RoleSwitch from "../components/auth/RoleSwitch";

function LoginPage({ goTo, onOtpRequired }) {
  return (
    <div className="login-page professional-login-page">
      <div className="login-card professional-login-card">
        <RoleSwitch
          active="professional"
          withAdmin
          onChange={(role) =>
            goTo(role === "admin" ? "admin-login" : "connexion-client")
          }
        />

        <div className="login-header">
          <div className="professional-login-icon">👤</div>
          <h1>
            RendezVous<span>Pro</span>
          </h1>
          <h2>Connexion Professionnel</h2>
          <p>
            Connectez-vous à votre espace professionnel
            et gérez vos rendez-vous simplement.
          </p>
        </div>

        <LoginForm onOtpRequired={onOtpRequired} />

        <div className="login-footer">
          <p>Vous n'avez pas encore de compte ?</p>
          <button type="button" onClick={() => goTo("inscription")}>
            S'inscrire
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;