
import OtpForm from "../components/auth/OtpForm";

function OtpPage({
  email,
  purpose,
  registrationData,
  goTo,
  onLoginSuccess,
}) {
  const isClient = registrationData?.role === "client";

  const backPage =
    purpose === "register"
      ? isClient ? "inscription-client" : "inscription"
      : "connexion";

  return (
    <div className="otp-page professional-otp-page">
      <div className="otp-card professional-otp-card">

        <div className="otp-icon">
          🔐
        </div>

        <div className="otp-header">
          <h1>
            RendezVous<span>Pro</span>
          </h1>

          <h2>Vérification OTP</h2>

          <p>
            Pour sécuriser votre compte, nous avons envoyé
            un code de vérification à l'adresse suivante :
          </p>

          <div className="otp-email">
            {email}
          </div>
        </div>

        <div className="otp-instructions">
          <span>📩</span>
          <p>
            Consultez votre boîte mail et saisissez le code
            reçu pour continuer.
          </p>
        </div>

        <OtpForm
          email={email}
          purpose={purpose}
          registrationData={registrationData}
          onLoginSuccess={onLoginSuccess}
                    onRegisterSuccess={() =>
            goTo(isClient ? "connexion-client" : "connexion")
          }
        />

        <button
          type="button"
          className="otp-back"
          onClick={() => goTo(backPage)}
        >
          ← Retour
        </button>

      </div>
    </div>
  );
}

export default OtpPage;
