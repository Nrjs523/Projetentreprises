import { useEffect, useState } from "react";
import { ProRequests, ProHours } from "../components/booking/Booking";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import {
  BadgeIcon,
  BriefcaseIcon,
  CheckIcon,
  ClockIcon,
  MailIcon,
  PhoneIcon,
  PlusIcon,
  TagIcon,
} from "../components/common/Icons";

import { getServices } from "../services/serviceService";
import { extractMessage } from "../services/http";

import "../styles/pro-dashboard.css";

const MAX_PREVIEW = 5;

function formatNumber(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return "—";
  return number % 1 === 0 ? String(number) : number.toFixed(2);
}

function ProDashboardPage({ user, onLogout, goTo }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getServices().then((result) => {
      if (!active) return;

      if (result.ok) {
        setServices(Array.isArray(result.data) ? result.data : []);
      } else {
        setError(extractMessage(result.data, "Impossible de charger vos services."));
      }

      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Statistiques calculées à partir des vrais services
  const activeServices = services.filter((service) => service.is_active);
  const hiddenCount = services.length - activeServices.length;

  const averagePrice = activeServices.length
    ? activeServices.reduce((sum, service) => sum + Number(service.price), 0) /
      activeServices.length
    : null;

  const averageDuration = activeServices.length
    ? Math.round(
        activeServices.reduce((sum, service) => sum + Number(service.duration), 0) /
          activeServices.length
      )
    : null;

  const displayValue = (value, suffix = "") =>
    loading || value === null ? "—" : `${formatNumber(value)}${suffix}`;

  const stats = [
    {
      label: "Services visibles",
      value: loading ? "—" : String(activeServices.length),
      hint: "Réservables par vos clients",
      tone: "emerald",
      icon: <CheckIcon />,
    },
    {
      label: "Services masqués",
      value: loading ? "—" : String(hiddenCount),
      hint: "Non visibles pour le moment",
      tone: "slate",
      icon: <BriefcaseIcon />,
    },
    {
      label: "Tarif moyen",
      value: displayValue(averagePrice, " DT"),
      hint: "Sur vos services visibles",
      tone: "indigo",
      icon: <TagIcon />,
    },
    {
      label: "Durée moyenne",
      value: displayValue(averageDuration, " min"),
      hint: "Sur vos services visibles",
      tone: "amber",
      icon: <ClockIcon />,
    },
  ];

  const latestServices = services.slice(0, MAX_PREVIEW);

  // Étapes de prise en main, calculées sur l'état réel du compte
  const steps = [
    { label: "Compte validé par l'administrateur", done: true },
    { label: "Créer votre premier service", done: services.length > 0 },
    { label: "Rendre un service visible aux clients", done: activeServices.length > 0 },
  ];
  const stepsDone = steps.filter((step) => step.done).length;
  const showOnboarding = !loading && !error && stepsDone < steps.length;

  const firstName = user?.first_name?.trim();

  return (
    <div className="prd-page">
      <Navbar isLoggedIn onLogout={onLogout} onLogoClick={() => goTo("espace")} />

      <main className="prd-main">
        <div className="prd-container">
          {/* En-tête */}
          <header className="prd-header">
            <div className="prd-company">
              <span className="prd-company-icon">
                <BriefcaseIcon />
              </span>

              <div>
                <h1>{firstName ? `Bonjour ${firstName}` : "Bonjour"}</h1>
                <p className="prd-company-line">
                  <strong>{user?.company_name || "Votre entreprise"}</strong>
                  <span className="prd-verified">
                    <BadgeIcon />
                    Compte vérifié
                  </span>
                </p>
              </div>
            </div>

            <div className="prd-header-actions">
              <button
                type="button"
                className="prd-secondary-btn"
                onClick={() => goTo("services")}
              >
                Gérer mes services
              </button>
              
            </div>
          </header>

          {error && (
            <div className="prd-alert" role="alert">
              {error}
            </div>
          )}

          {/* Indicateurs */}
          <section className="prd-stats" aria-label="Indicateurs">
            {stats.map((stat) => (
              <article className={`prd-stat is-${stat.tone}`} key={stat.label}>
                <span className="prd-stat-icon">{stat.icon}</span>
                <div>
                  <p className="prd-stat-label">{stat.label}</p>
                  <strong className="prd-stat-value">{stat.value}</strong>
                  <small>{stat.hint}</small>
                </div>
              </article>
            ))}
          </section>

          <div className="prd-grid">
            {/* Colonne principale */}
            
            <div className="prd-col">
              <ProRequests />
              {showOnboarding && (
                <section className="prd-card prd-onboarding">
                  <div className="prd-card-head">
                    <h2>Pour bien démarrer</h2>
                    <span className="prd-pill">
                      {stepsDone} sur {steps.length}
                    </span>
                  </div>

                  <div
                    className="prd-progress"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={steps.length}
                    aria-valuenow={stepsDone}
                  >
                    <span style={{ width: `${(stepsDone / steps.length) * 100}%` }} />
                  </div>

                  <ul className="prd-steps">
                    {steps.map((step) => (
                      <li key={step.label} className={step.done ? "is-done" : ""}>
                        <span className="prd-step-mark">
                          {step.done && <CheckIcon />}
                        </span>
                        {step.label}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="prd-primary-btn"
                    onClick={() => goTo("services")}
                  >
                    <PlusIcon />
                    Créer un service
                  </button>
                </section>
              )}

              <section className="prd-card">
                <div className="prd-card-head">
                  <h2>Mes derniers services</h2>
                  {services.length > MAX_PREVIEW && (
                    <button
                      type="button"
                      className="prd-link-btn"
                      onClick={() => goTo("services")}
                    >
                      Voir les {services.length} services
                    </button>
                  )}
                </div>

                {loading ? (
                  <p className="prd-empty">Chargement…</p>
                ) : latestServices.length === 0 ? (
                  <p className="prd-empty">
                    Vous n’avez pas encore de service. Créez-en un pour qu’il
                    apparaisse sur votre page publique.
                  </p>
                ) : (
                  <ul className="prd-service-list">
                    {latestServices.map((service) => (
                      <li key={service.id}>
                        <div>
                          <p className="prd-service-name">
                            {service.name}
                            {!service.is_active && (
                              <span className="prd-badge-off">Masqué</span>
                            )}
                          </p>
                          <p className="prd-service-meta">
                            <ClockIcon />
                            {service.duration} min
                          </p>
                        </div>
                        <strong>{formatNumber(service.price)} DT</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Colonne latérale */}
            <aside className="prd-col">
              <ProHours />
              <section className="prd-card">
                <div className="prd-card-head">
                  <h2>Mon compte</h2>
                  <span className="prd-status">
                    <span aria-hidden="true" />
                    Actif
                  </span>
                </div>

                <dl className="prd-account">
                  <div>
                    <dt>Entreprise</dt>
                    <dd>{user?.company_name || "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <MailIcon /> E-mail
                    </dt>
                    <dd>{user?.email || "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <PhoneIcon /> Téléphone
                    </dt>
                    <dd>{user?.phone || "—"}</dd>
                  </div>
                </dl>
              </section>

            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ProDashboardPage;