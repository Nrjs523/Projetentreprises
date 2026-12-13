import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import HeroSection from "../components/home/HeroSection";
import FeaturesSection from "../components/home/FeaturesSection";
import CompaniesSection from "../components/home/CompaniesSection";

function HomePage({ goTo, onOpenCompany }) {
  return (
    <div className="home-page">
      {/* Barre de navigation */}
      <Navbar
        onLogin={() => goTo("connexion-client")}
        onRegister={() => goTo("inscription-client")}
        onAdmin={() => goTo("admin-login")}
      />

      <HeroSection
        onRegister={() => goTo("inscription-client")}
        onLogin={() => goTo("connexion-client")}
      />

      {/* Présentation des fonctionnalités */}
      <FeaturesSection />
      <CompaniesSection onOpenCompany={onOpenCompany} />

      {/* Pied de page */}
      <Footer id="about" />
    </div>
  );
}

export default HomePage;