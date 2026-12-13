import { useEffect, useState } from "react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { BookingPanel } from "../components/booking/Booking";
import { getPublicCompany } from "../services/companyService";
import { extractMessage } from "../services/http";

import "../styles/public-services.css";

function CompanyServicesPage({ companyId, goTo, user, onLogout }) {
  const homePage = user ? "espace" : "connexion-client";
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCompany() {
      setLoading(true);
      setError("");

      const result = await getPublicCompany(companyId);

      if (!isMounted) return;

      if (result.ok) {
        setCompany(result.data);
      } else if (result.status === 404) {
        setError("Ce professionnel n'est pas disponible.");
      } else {
        setError(
          extractMessage(result.data, "Impossible de charger ce professionnel.")
        );
      }

      setLoading(false);
    }

    loadCompany();

    return () => {
      isMounted = false;
    };
  }, [companyId]);
const [selected, setSelected] = useState(null);
  const services = company?.services || [];

  return (
    <div className="home-page">
      <Navbar
        showLinks={false}
        isLoggedIn={Boolean(user)}
        onLogout={onLogout}
        onLogoClick={() => goTo(homePage)}
        onLogin={() => goTo("connexion-client")}
        onRegister={() => goTo("inscription-client")}
                onAdmin={() => goTo("admin-login")}
      />

      <main className="company-page">
        <button
          type="button"
          className="secondary-btn company-back-btn"
          onClick={() => goTo(homePage)}
        >
          ← Retour aux professionnels
        </button>

        {loading && (
          <p className="public-services-message">Chargement...</p>
        )}

        {!loading && error && (
          <p className="public-services-error">{error}</p>
        )}

        {!loading && company && (
          <>
            <section className="company-header">
              <span className="company-avatar company-avatar-lg" aria-hidden="true">
                {(company.company_name || "?").charAt(0).toUpperCase()}
              </span>

              <div className="company-header-info">
                <h1>{company.company_name}</h1>

                <div className="company-header-meta">
                  <span className="company-sector">{company.sector}</span>

                  {company.city && (
                    <span className="company-card-city">📍 {company.city}</span>
                  )}
                </div>

                <p>
                  {company.description || "Aucune description disponible."}
                </p>
              </div>
            </section>

            <section className="public-services-section company-services">
              <div className="public-services-heading">
                <h2>Services proposés ({services.length})</h2>
              </div>

              {services.length === 0 ? (
                <p className="public-services-message">
                  Ce professionnel n'a pas encore publié de service.
                </p>
              ) : (
                <div className="public-services-grid">
                  {services.map((service) => (
                    <article className="public-service-card" key={service.id}>
                      <div className="public-service-icon">✦</div>

                      <h3>{service.name}</h3>

                      <p className="public-service-description">
                        {service.description || "Aucune description disponible."}
                      </p>

                      <div className="public-service-details">
                        <span className="public-service-price">
                          {service.price} DT
                        </span>

                        <span className="public-service-duration">
                          {service.duration} min
                        </span>
                      </div>
                      {user?.role === "client" && (
  <button type="button" className="bk-btn" onClick={() => setSelected(service)}>
    Réserver
  </button>
)}
                    </article>
                  ))}
                </div>
              )}
              {selected && <BookingPanel key={selected.id} service={selected} />}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default CompanyServicesPage;