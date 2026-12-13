
import { useEffect, useState } from "react";
import { get } from "../../services/http";
import { extractMessage } from "../../services/http";
import "../../styles/public-services.css";

function ServicesSection() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadServices() {
      const result = await get("/services/public/");

      if (result.ok && Array.isArray(result.data)) {
        setServices(result.data);
      } else {
        setError(extractMessage(result.data, "Impossible de charger les services."));
      }

      setLoading(false);
    }

    loadServices();
  }, []);

  return (
    <section className="public-services-section" id="services">
      <div className="public-services-container">
        <div className="public-services-heading">
          <span className="public-services-label">Nos prestations</span>
          <h2>Découvrez nos services</h2>
          <p>
            Trouvez le service qui répond à vos besoins et prenez rendez-vous
            facilement avec nos professionnels.
          </p>
        </div>

        {loading && (
          <p className="public-services-message">
            Chargement des services...
          </p>
        )}

        {error && (
          <p className="public-services-error">{error}</p>
        )}

        {!loading && !error && services.length === 0 && (
          <p className="public-services-message">
            Aucun service disponible pour le moment.
          </p>
        )}

        {!loading && services.length > 0 && (
          <div className="public-services-grid">
            {services.map((service) => (
              <article className="public-service-card" key={service.id}>
                <div className="public-service-icon">✦</div>

                <h3>{service.name}</h3>

                <p className="public-service-description">
                  {service.description || "Aucune description disponible."}
                </p>

                <div className="public-service-company">
                  <span>Entreprise</span>
                  <strong>{service.company_name}</strong>
                </div>

                <div className="public-service-details">
                  <span className="public-service-price">
                    {service.price} DT
                  </span>

                  <span className="public-service-duration">
                    {service.duration} min
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ServicesSection;
