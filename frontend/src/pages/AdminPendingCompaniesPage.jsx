import { useEffect, useState } from "react";
import "../styles/prototype.css";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import {
  getPendingCompanies,
  approveCompany,
  rejectCompany,
} from "../services/authService";

import { extractMessage } from "../services/http";

function AdminPendingCompaniesPage({ onLogout }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCompanies() {
      try {
        setLoading(true);
        setError("");

        const result = await getPendingCompanies();

        if (!isMounted) return;

        if (result.ok) {
          const data = result.data?.companies;
          setCompanies(Array.isArray(data) ? data : []);
        } else {
          setError(
            extractMessage(result.data, "Impossible de charger les comptes.")
          );
        }
      } catch (err) {
        if (isMounted) setError("Erreur de connexion au serveur.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCompanies();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "approved":
        return "Accepté";
      case "rejected":
        return "Refusé";
      default:
        return "En attente";
    }
  };

  const handleCompanyAction = async (companyId, action) => {
    try {
      setActionLoading(companyId);
      setError("");
      setMessage("");

      const result =
        action === "approve"
          ? await approveCompany(companyId)
          : await rejectCompany(companyId);

      if (result.ok) {
        setCompanies((previous) =>
          previous.map((company) =>
            company.id === companyId
              ? {
                  ...company,
                  status: action === "approve" ? "approved" : "rejected",
                }
              : company
          )
        );

        setMessage(
          action === "approve"
            ? "Entreprise acceptée avec succès."
            : "Entreprise refusée avec succès."
        );
      } else {
        setError(
          extractMessage(
            result.data,
            "Impossible de traiter cette demande."
          )
        );
      }
    } catch (err) {
      setError("Erreur de connexion au serveur.");
    } finally {
      setActionLoading(null);
    }
  };

  const renderCompanyTable = (list) => (
    list.length === 0 ? (
      <div className="admin-message-card">
        <p>Aucun compte dans cette catégorie.</p>
      </div>
    ) : (
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Entreprise</th>
              <th>Secteur</th>
              <th>Ville</th>
              <th>Professionnel</th>
              <th>Email</th>
              <th>Téléphone</th>        
              <th>Document</th>
              <th>Statut</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {list.map((company) => (
              <tr key={company.id}>
                <td>
                  <strong className="admin-company-name">
                    {company.company_name || "-"}
                  </strong>
                </td>

                <td>{company.sector || "-"}</td>
                <td>{company.city || "-"}</td>

                <td>
                  {company.owner_first_name || ""}{" "}
                  {company.owner_last_name || ""}
                </td>

                <td>{company.owner_email || "-"}</td>
                <td>{company.owner_phone || "-"}</td> 

                <td>
                  {company.verification_document ? (
                    <a
                      href={company.verification_document}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-document-link"
                    >
                      Voir le document ↗
                    </a>
                  ) : "-"}
                </td>

                <td>
                  <span className={`admin-status-badge ${company.status}`}>
                    {getStatusLabel(company.status)}
                  </span>
                </td>

                <td>{formatDate(company.created_at)}</td>

                <td>
                  {company.status === "pending" ? (
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="btn-approve"
                        disabled={actionLoading !== null}
                        onClick={() =>
                          handleCompanyAction(company.id, "approve")
                        }
                      >
                        {actionLoading === company.id
                          ? "Traitement..."
                          : "Accepter"}
                      </button>

                      <button
                        type="button"
                        className="btn-reject"
                        disabled={actionLoading !== null}
                        onClick={() =>
                          handleCompanyAction(company.id, "reject")
                        }
                      >
                        Refuser
                      </button>
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  );

  const pendingCompanies = companies.filter(
    (company) => company.status === "pending"
  );

  const approvedCompanies = companies.filter(
    (company) => company.status === "approved"
  );

  const rejectedCompanies = companies.filter(
    (company) => company.status === "rejected"
  );

  return (
    <div className="home-page admin-page">
      <Navbar isLoggedIn onLogout={onLogout} />

      <main className="admin-main">
        <div className="admin-content">

          <div className="admin-header">
            <span className="welcome">Espace Administrateur</span>

            <h1>
              Administration de la <span>plateforme</span>
            </h1>

            <p>
              Gérez les demandes d'inscription des professionnels
              sur RendezVousPro.
            </p>
          </div>

          <div className="admin-stats-grid">
            <div className="admin-stats-card is-pending">
              <div>
                <p>Demandes en attente</p>
                <strong>{pendingCompanies.length}</strong>
              </div>
              <div className="admin-stats-icon">⏳</div>
            </div>

            <div className="admin-stats-card is-approved">
              <div>
                <p>Entreprises validées</p>
                <strong>{approvedCompanies.length}</strong>
              </div>
              <div className="admin-stats-icon">✅</div>
            </div>

            <div className="admin-stats-card is-rejected">
              <div>
                <p>Demandes refusées</p>
                <strong>{rejectedCompanies.length}</strong>
              </div>
              <div className="admin-stats-icon">⛔</div>
            </div>
          </div>

          {message && (
            <div className="admin-message-card">
              <p>{message}</p>
            </div>
          )}

          {loading && (
            <div className="admin-message-card">
              <div className="admin-loader"></div>
              <p>Chargement des comptes...</p>
            </div>
          )}

          {!loading && error && (
            <div className="admin-error-card" role="alert">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && (
            <>
              <section className="admin-section">
                <div className="admin-section-header">
                  <div>
                    <h2>Demandes en attente</h2>
                    <p>Les comptes qui attendent votre validation.</p>
                  </div>

                  <span className="admin-count">
                    {pendingCompanies.length} demande(s)
                  </span>
                </div>

                {renderCompanyTable(pendingCompanies)}
              </section>

 <section className="pw-card">
  <div className="pw-title">
    <h2>Entreprises actives sur la plateforme ({approvedCompanies.length})</h2>
  </div>
  {approvedCompanies.map((company) => (
    <div key={company.id} className="pw-company pw-row">
      <span>
        <strong style={{ fontSize: 14 }}>{company.company_name}</strong> ({company.sector} • {company.city || "-"})
      </span>
      <span className="pw-ok"><i className="fa-solid fa-circle-check" /> Validée & Visible</span>
    </div>
  ))}
</section>

              <section className="admin-section">
                <div className="admin-section-header">
                  <div>
                    <h2>Comptes refusés</h2>
                    <p>Les professionnels dont la demande a été refusée.</p>
                  </div>

                  <span className="admin-count">
                    {rejectedCompanies.length} compte(s)
                  </span>
                </div>

                {renderCompanyTable(rejectedCompanies)}
              </section>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AdminPendingCompaniesPage;