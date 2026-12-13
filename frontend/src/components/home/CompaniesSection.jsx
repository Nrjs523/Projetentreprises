import { useEffect, useState } from "react";

import { getPublicCompanies } from "../../services/companyService";
import { extractMessage } from "../../services/http";

import "../../styles/public-services.css";

function CompaniesSection({ onOpenCompany }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCompanies() {
      const result = await getPublicCompanies();

      if (!isMounted) return;

      if (result.ok && Array.isArray(result.data)) {
        setCompanies(result.data);
      } else {
        setError(
          extractMessage(result.data, "Impossible de charger les professionnels.")
        );
      }

      setLoading(false);
    }

    loadCompanies();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="public-services-section" id="professionnels">
      <div className="public-services-container">
        <div className="public-services-heading">
          <span className="public-services-label">Nos professionnels</span>

          <h2>Trouvez le bon professionnel</h2>

          <p>
            Découvrez les professionnels validés par RendezVousPro et
            consultez l'ensemble de leurs services.
          </p>
        </div>

        {loading && (
          <p className="public-services-message">
            Chargement des professionnels...
          </p>
        )}

        {error && <p className="public-services-error">{error}</p>}

        {!loading && !error && companies.length === 0 && (
          <p className="public-services-message">
            Aucun professionnel disponible pour le moment.
          </p>
        )}

        {!loading && companies.length > 0 && (
          <div className="public-services-grid">
            {companies.map((company) => (
              <button
                type="button"
                className="company-card"
                key={company.id}
                onClick={() => onOpenCompany(company.id)}
              >
                <div className="company-card-top">
                  <span className="company-avatar" aria-hidden="true">
                    {(company.company_name || "?").charAt(0).toUpperCase()}
                  </span>

                  <div className="company-card-title">
                    <h3>{company.company_name}</h3>
                    {company.city && (
                      <span className="company-card-city">
                        📍 {company.city}
                      </span>
                    )}
                  </div>
                </div>

                <span className="company-sector">{company.sector}</span>

                <p className="company-description">
                  {company.description || "Aucune description disponible."}
                </p>

                <span className="company-card-link">
                  Voir les services
                  {company.services_count > 0 && ` (${company.services_count})`}
                  {" →"}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default CompaniesSection;