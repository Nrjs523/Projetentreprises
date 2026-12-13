import { useEffect, useRef, useState } from "react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../services/serviceService";

import { extractMessage } from "../services/http";
import {
  BadgeIcon,
  BriefcaseIcon,
  ClockIcon,
  CopyIcon,
  PenIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../components/common/Icons";

import "../styles/services.css";

const DURATION_PRESETS = [15, 30, 45, 60, 90];

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  duration: "",
  is_active: true,
};

function formatPrice(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return value;
  return number % 1 === 0 ? String(number) : number.toFixed(2);
}

function ServicesPage({ user, goTo, onLogout }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const formRef = useRef(null);
  const nameRef = useRef(null);

  // Erreurs affichées sous chaque champ après une tentative d'envoi
  const fieldErrors = {
    name: form.name.trim() ? "" : "Donnez un nom à la prestation.",
    duration:
      Number(form.duration) > 0 ? "" : "Indiquez une durée supérieure à 0.",
    price:
      form.price !== "" && Number(form.price) >= 0
        ? ""
        : "Indiquez un tarif (0 si gratuit).",
  };
  const showError = (field) => (submitted ? fieldErrors[field] : "");

  // Recharger la liste après une action
  const loadServices = async () => {
    const result = await getServices();

    if (result.ok) {
      setServices(Array.isArray(result.data) ? result.data : []);
    } else {
      setError(extractMessage(result.data, "Impossible de charger les services."));
    }
  };

  // Premier chargement
  useEffect(() => {
    let active = true;

    getServices().then((result) => {
      if (!active) return;

      if (result.ok) {
        setServices(Array.isArray(result.data) ? result.data : []);
      } else {
        setError(extractMessage(result.data, "Impossible de charger les services."));
      }

      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Le message de succès disparaît tout seul
  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setSubmitted(false);
  };

  // Ajouter ou modifier un service
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const serviceData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: form.price,
      duration: Number(form.duration),
      is_active: form.is_active,
    };

    setSubmitted(true);

    if (fieldErrors.name || fieldErrors.price || fieldErrors.duration) {
      return;
    }

    setSaving(true);

    const result = editingId
      ? await updateService(editingId, serviceData)
      : await createService(serviceData);

    if (result.ok) {
      setSuccess(
        editingId
          ? `« ${serviceData.name} » a été modifié.`
          : `« ${serviceData.name} » a été ajouté à votre catalogue.`
      );

      resetForm();
      await loadServices();
    } else {
      setError(extractMessage(result.data, "Une erreur est survenue."));
    }

    setSaving(false);
  };

  // Préparer la modification
  const handleEdit = (service) => {
    setEditingId(service.id);
    setConfirmDeleteId(null);
    setForm({
      name: service.name || "",
      description: service.description || "",
      price: service.price ?? "",
      duration: service.duration ?? "",
      is_active: service.is_active,
    });

    setError("");
    setSuccess("");
    setSubmitted(false);

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  };

  // Préparer un nouveau service à partir d'un existant
  const handleDuplicate = (service) => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setForm({
      name: `${service.name} (copie)`.slice(0, 150),
      description: service.description || "",
      price: service.price ?? "",
      duration: service.duration ?? "",
      is_active: service.is_active,
    });

    setError("");
    setSuccess("");
    setSubmitted(false);

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  };

  // Activer / désactiver un service sans ouvrir le formulaire
  const handleToggleActive = async (service) => {
    setError("");
    setSuccess("");

    const result = await updateService(service.id, {
      name: service.name,
      description: service.description,
      price: service.price,
      duration: service.duration,
      is_active: !service.is_active,
    });

    if (result.ok) {
      setServices((previous) =>
        previous.map((item) =>
          item.id === service.id ? { ...item, is_active: !item.is_active } : item
        )
      );
    } else {
      setError(extractMessage(result.data, "Impossible de modifier le service."));
    }
  };

  // Supprimer un service (après confirmation dans la ligne)
  const handleDelete = async (service) => {
    setError("");
    setSuccess("");

    const result = await deleteService(service.id);

    setConfirmDeleteId(null);

    if (result.ok) {
      setSuccess(`« ${service.name} » a été supprimé.`);

      if (editingId === service.id) {
        resetForm();
      }

      await loadServices();
    } else {
      setError(extractMessage(result.data, "Impossible de supprimer le service."));
    }
  };

  const activeCount = services.filter((service) => service.is_active).length;
  const hiddenCount = services.length - activeCount;

  const normalizedQuery = query.trim().toLowerCase();
  const visibleServices = services.filter((service) => {
    if (filter === "active" && !service.is_active) return false;
    if (filter === "hidden" && service.is_active) return false;
    if (!normalizedQuery) return true;
    return `${service.name} ${service.description || ""}`
      .toLowerCase()
      .includes(normalizedQuery);
  });

  return (
    <div className="svc-page">
      <Navbar isLoggedIn onLogout={onLogout} onLogoClick={() => goTo("espace")} />

      <main className="svc-main">
        <div className="svc-container">
          {/* En-tête entreprise */}
          <header className="svc-header">
            <div className="svc-company">
              <span className="svc-company-icon">
                <BriefcaseIcon />
              </span>

              <div>
                <div className="svc-company-line">
                  <h1>{user?.company_name || "Mes services"}</h1>
                  <span className="svc-verified">
                    <BadgeIcon />
                    Compte vérifié
                  </span>
                </div>
                <p>Gérez les prestations que vos clients peuvent réserver.</p>
              </div>
            </div>

            <button
              type="button"
              className="svc-back-btn"
              onClick={() => goTo("espace")}
            >
              Retour au tableau de bord
            </button>
          </header>

          {error && (
            <div className="svc-alert svc-alert-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="svc-alert svc-alert-success" role="status">
              {success}
            </div>
          )}

          <div className="svc-layout">
            {/* Formulaire */}
            <section className="svc-card svc-form-card" ref={formRef}>
              <h2 className="svc-card-title">
                <span className="svc-title-icon">
                  {editingId ? <PenIcon /> : <PlusIcon />}
                </span>
                {editingId ? "Modifier le service" : "Créer un nouveau service"}
              </h2>

              <form onSubmit={handleSubmit} className="svc-form" noValidate>
                <div className="svc-field">
                  <div className="svc-label-line">
                    <label htmlFor="service-name">Nom de la prestation</label>
                    <small>{form.name.length}/150</small>
                  </div>
                  <input
                    id="service-name"
                    ref={nameRef}
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ex : Consultation spécialisée"
                    maxLength={150}
                    aria-invalid={Boolean(showError("name"))}
                  />
                  {showError("name") && (
                    <span className="svc-field-error">{showError("name")}</span>
                  )}
                </div>

                <div className="svc-row">
                  <div className="svc-field">
                    <label htmlFor="service-duration">Durée</label>
                    <div className="svc-input-wrap">
                      <input
                        id="service-duration"
                        name="duration"
                        type="number"
                        min="5"
                        step="5"
                        value={form.duration}
                        onChange={handleChange}
                        placeholder="30"
                        aria-invalid={Boolean(showError("duration"))}
                      />
                      <span className="svc-suffix">min</span>
                    </div>
                    {showError("duration") && (
                      <span className="svc-field-error">{showError("duration")}</span>
                    )}
                  </div>

                  <div className="svc-field">
                    <label htmlFor="service-price">Tarif</label>
                    <div className="svc-input-wrap">
                      <input
                        id="service-price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={handleChange}
                        placeholder="60"
                        aria-invalid={Boolean(showError("price"))}
                      />
                      <span className="svc-suffix">DT</span>
                    </div>
                    {showError("price") && (
                      <span className="svc-field-error">{showError("price")}</span>
                    )}
                  </div>
                </div>

                <div className="svc-presets" role="group" aria-label="Durées courantes">
                  {DURATION_PRESETS.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      className={
                        Number(form.duration) === minutes
                          ? "svc-preset is-selected"
                          : "svc-preset"
                      }
                      onClick={() =>
                        setForm((previous) => ({ ...previous, duration: minutes }))
                      }
                    >
                      {minutes} min
                    </button>
                  ))}
                </div>

                <div className="svc-field">
                  <div className="svc-label-line">
                    <label htmlFor="service-description">Description</label>
                    <small>{form.description.length}/500</small>
                  </div>
                  <textarea
                    id="service-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Ce que comprend la prestation, ce que le client doit apporter…"
                    rows="4"
                    maxLength={500}
                  />
                </div>

                {/* Aperçu tel que le client le verra */}
                <div className="svc-preview" aria-label="Aperçu côté client">
                  <p className="svc-preview-label">Aperçu côté client</p>

                  <div className={form.is_active ? "svc-preview-card" : "svc-preview-card is-off"}>
                    <div className="svc-preview-top">
                      <h3>{form.name.trim() || "Nom de la prestation"}</h3>
                      <strong>{form.price !== "" ? formatPrice(form.price) : "—"} DT</strong>
                    </div>

                    <p className="svc-preview-desc">
                      {form.description.trim() || "La description apparaîtra ici."}
                    </p>

                    <div className="svc-preview-foot">
                      <span>
                        <ClockIcon />
                        {Number(form.duration) > 0 ? `${form.duration} min` : "— min"}
                      </span>
                      <span className="svc-preview-cta">Réserver</span>
                    </div>

                    {!form.is_active && (
                      <span className="svc-preview-off">Masqué aux clients</span>
                    )}
                  </div>
                </div>

                <label className="svc-switch-line">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                  />
                  <span className="svc-switch" aria-hidden="true" />
                  <span>
                    <strong>Réservable par les clients</strong>
                    <small>
                      {form.is_active
                        ? "Le service apparaît sur votre page publique."
                        : "Le service reste masqué aux clients."}
                    </small>
                  </span>
                </label>

                <div className="svc-actions">
                  {editingId && (
                    <button
                      type="button"
                      className="svc-secondary-btn"
                      onClick={resetForm}
                    >
                      Annuler
                    </button>
                  )}

                  <button
                    type="submit"
                    className="svc-primary-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Enregistrement…"
                      : editingId
                        ? "Enregistrer les modifications"
                        : "Ajouter au catalogue"}
                  </button>
                </div>
              </form>
            </section>

            {/* Catalogue */}
            <section className="svc-card svc-list-card">
              <div className="svc-list-head">
                <h2 className="svc-card-title">Catalogue des prestations</h2>
                <span className="svc-count">
                  {activeCount} actif{activeCount > 1 ? "s" : ""} sur {services.length}
                </span>
              </div>

              {services.length > 0 && (
                <div className="svc-toolbar">
                  <div className="svc-filters" role="group" aria-label="Filtrer les services">
                    {[
                      ["all", `Tous (${services.length})`],
                      ["active", `Visibles (${activeCount})`],
                      ["hidden", `Masqués (${hiddenCount})`],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={filter === value ? "svc-filter is-selected" : "svc-filter"}
                        onClick={() => setFilter(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <label className="svc-search">
                    <SearchIcon />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Rechercher"
                      aria-label="Rechercher un service"
                    />
                  </label>
                </div>
              )}

              {loading ? (
                <p className="svc-empty">Chargement des services…</p>
              ) : services.length === 0 ? (
                <div className="svc-empty">
                  <h3>Votre catalogue est vide</h3>
                  <p>
                    Créez votre première prestation avec le formulaire : elle sera
                    visible par les clients dès qu’elle est active.
                  </p>
                </div>
              ) : visibleServices.length === 0 ? (
                <p className="svc-empty">Aucun service ne correspond à votre recherche.</p>
              ) : (
                <ul className="svc-list">
                  {visibleServices.map((service) => (
                    <li
                      key={service.id}
                      className={
                        editingId === service.id
                          ? "svc-item is-editing"
                          : service.is_active
                            ? "svc-item"
                            : "svc-item is-inactive"
                      }
                    >
                      <div className="svc-item-body">
                        <div className="svc-item-title">
                          <h3>{service.name}</h3>
                          {!service.is_active && (
                            <span className="svc-badge-off">Masqué</span>
                          )}
                        </div>

                        {service.description && (
                          <p className="svc-item-desc">{service.description}</p>
                        )}

                        <p className="svc-item-meta">
                          <span>
                            <ClockIcon />
                            {service.duration} min
                          </span>
                          <strong>{formatPrice(service.price)} DT</strong>
                        </p>
                      </div>

                      {confirmDeleteId === service.id ? (
                        <div className="svc-confirm" role="alertdialog">
                          <span>Supprimer ce service ?</span>
                          <button
                            type="button"
                            className="svc-confirm-yes"
                            onClick={() => handleDelete(service)}
                          >
                            Supprimer
                          </button>
                          <button
                            type="button"
                            className="svc-confirm-no"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Garder
                          </button>
                        </div>
                      ) : (
                        <div className="svc-item-actions">
                          <label
                            className="svc-switch-mini"
                            title={
                              service.is_active
                                ? "Masquer aux clients"
                                : "Rendre réservable"
                            }
                          >
                            <input
                              type="checkbox"
                              checked={service.is_active}
                              onChange={() => handleToggleActive(service)}
                              aria-label={`Activer ${service.name}`}
                            />
                            <span className="svc-switch" aria-hidden="true" />
                          </label>

                          <button
                            type="button"
                            className="svc-icon-btn"
                            onClick={() => handleDuplicate(service)}
                            title="Dupliquer"
                            aria-label={`Dupliquer ${service.name}`}
                          >
                            <CopyIcon />
                          </button>

                          <button
                            type="button"
                            className="svc-icon-btn"
                            onClick={() => handleEdit(service)}
                            title="Modifier"
                            aria-label={`Modifier ${service.name}`}
                          >
                            <PenIcon />
                          </button>

                          <button
                            type="button"
                            className="svc-icon-btn is-danger"
                            onClick={() => setConfirmDeleteId(service.id)}
                            title="Supprimer"
                            aria-label={`Supprimer ${service.name}`}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ServicesPage;