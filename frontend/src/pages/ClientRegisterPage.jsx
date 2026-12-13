import RoleSwitch from "../components/auth/RoleSwitch";
import ClientRegisterForm from "../components/auth/ClientRegisterForm";

function ClientRegisterPage({ goTo, onOtpRequired }) {
  return (
    <div className="register-page professional-register-page">
      <div className="register-container client-register-container">
        <RoleSwitch active="client" onChange={() => goTo("inscription")} />

        <div className="register-header">
          <div className="register-icon">👤</div>
          <h1>
            RendezVous<span>Pro</span>
          </h1>
          <h2>Créer un compte client</h2>
          <p>
            Inscrivez-vous pour découvrir les professionnels
            et gérer vos rendez-vous.
          </p>
        </div>

        <ClientRegisterForm onOtpRequired={onOtpRequired} />

        <div className="register-footer">
          <p>Vous avez déjà un compte ?</p>
          <button type="button" onClick={() => goTo("connexion-client")}>
            Se connecter
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClientRegisterPage;