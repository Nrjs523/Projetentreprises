function Footer({ id }) {
  return (
    <footer id={id} className="footer">
      <div className="footer-content">
        <p>
          <span>RendezVousPro</span> — Simplifiez la gestion de vos
          rendez-vous professionnels.
        </p>

        <p className="footer-description">
          © {new Date().getFullYear()} Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}

export default Footer;