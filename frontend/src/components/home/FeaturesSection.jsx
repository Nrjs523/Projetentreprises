import FeatureCard from "./FeatureCard";

const FEATURES = [
  {
    icon: "📅",
    title: "Gestion des rendez-vous",
    text: "Organisez facilement vos rendez-vous professionnels.",
  },
  {
    icon: "⏱️",
    title: "Gain de temps",
    text: "Optimisez votre temps et simplifiez votre organisation.",
  },
  {
    icon: "🔒",
    title: "Accès sécurisé",
    text: "Accédez à votre espace professionnel en toute sécurité.",
  },
];

function FeaturesSection() {
  return (
    <section id="services" className="features">
      <h2>Pourquoi choisir RendezVousPro ?</h2>

      <div className="feature-list">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
}

export default FeaturesSection;
