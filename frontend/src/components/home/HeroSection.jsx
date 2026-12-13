
import CalendarCard from "./CalendarCard";

function HeroSection({ onRegister, onLogin }) {
  return (
    <main id="accueil" className="hero">
      {/* Contenu principal */}
      <div className="hero-content">
        <span className="welcome">
          Bienvenue sur RendezVousPro
        </span>

        <h1>
          Gérez vos rendez-vous
          <span> simplement et efficacement.</span>
        </h1>

        <p>
          Une plateforme simple et moderne pour gérer votre activité
          professionnelle, organiser vos rendez-vous et gagner du temps.
        </p>

        {/* Boutons d'action */}
        <div className="hero-buttons">
          <button
            type="button"
            className="register-btn"
            onClick={onRegister}
          >
            Commencer maintenant
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={onLogin}
          >
            Se connecter
          </button>
        </div>
      </div>

      {/* Illustration du calendrier */}
      <div className="hero-image" aria-label="Aperçu de la gestion des rendez-vous">
        <CalendarCard
          icon="📅"
          title="Votre temps, mieux organisé."
          withLines
        >
          <p>
            Planifiez et gérez vos rendez-vous en toute simplicité.
          </p>
        </CalendarCard>
      </div>
    </main>
  );
}

export default HeroSection;
