import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import BookingWizard from "../components/booking/BookingWizard";
import "../styles/prototype.css";

function ClientDashboardPage({ user, onLogout, goTo }) {
  const [booking, setBooking] = useState(false);
  const [sent, setSent] = useState(false);
  const initials = `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase();

  const toggle = () => {
    setBooking(!booking);
    setSent(false);
  };

  const done = () => {
    setBooking(false);
    setSent(true);
  };

  return (
    <div className="home-page">
      <Navbar isLoggedIn onLogout={onLogout} onLogoClick={() => goTo("espace")} />

      <main className="pw">
        <div className="pw-card pw-head pw-row">
          <div className="pw-user">
            <div className="pw-avatar">{initials}</div>
            <div>
              <h1>Bonjour, {user?.first_name} {user?.last_name}</h1>
              <p className="pw-muted">Espace Client • Gérez vos réservations en ligne 24/7</p>
            </div>
          </div>

          <button type="button" className="pw-primary" onClick={toggle}>
            <i className={`fa-solid ${booking ? "fa-xmark" : "fa-calendar-plus"}`} />{" "}
            {booking ? "Fermer" : "Prendre un RDV"}
          </button>
        </div>

        {sent && (
          <p role="status" className="pw-card pw-head">
            Demande envoyée. En attente de la confirmation du professionnel.
          </p>
        )}

        {booking && <BookingWizard onDone={done} />}
      </main>

      <Footer />
    </div>
  );
}

export default ClientDashboardPage;