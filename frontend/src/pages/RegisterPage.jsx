import RegisterForm from "../components/auth/RegisterForm";
import RoleSwitch from "../components/auth/RoleSwitch";

function RegisterPage({ goTo, onOtpRequired }) {
  return (
    <div className="register-page professional-register-page">
      <div className="register-container professional-register-container">
        <RoleSwitch
          active="professional"
          onChange={() => goTo("inscription-client")}
        />

        <div className="register-header">
          <div className="register-icon">🏢</div>
          <h1>
            RendezVous<span>Pro</span>
          </h1>
          <h2>Créer un compte professionnel</h2>
          <p>
            Rejoignez RendezVousPro et gérez vos rendez-vous
            facilement grâce à une plateforme simple et efficace.
          </p>
        </div>

        <RegisterForm onOtpRequired={onOtpRequired} />

        <div className="register-footer">
          <p>Vous avez déjà un compte ?</p>
          <button type="button" onClick={() => goTo("connexion")}>
            Se connecter
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;