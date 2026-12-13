import logo from "../../assets/logo.png";

function Navbar({
  isLoggedIn = false,
  onLogin,
  onRegister,
  onAdmin,
  onLogout,
  onLogoClick,
  showLinks = true,
}) {
  const handleLogoClick = (event) => {
    event.preventDefault();

    if (onLogoClick) {
      onLogoClick();
      return;
    }

    if (!isLoggedIn) {
      window.location.hash = "accueil";
    }
  };

  return (
    <header className="navbar">
      <a
        href="#accueil"
        className="logo"
        onClick={handleLogoClick}
        aria-label="RendezVousPro - Accueil"
      >
        <img src={logo} alt="" className="logo-img" />
        <span className="logo-text">
          RendezVous<span>Pro</span>
        </span>
      </a>

      {!isLoggedIn && showLinks && (
        <nav className="nav-links" aria-label="Navigation principale">
          <a href="#accueil">Accueil</a>
          <a href="#professionnels">Professionnels</a>
          <a href="#about">À propos</a>
        </nav>
      )}

      <div className="nav-buttons">
        {isLoggedIn ? (
          <button type="button" className="login-btn" onClick={onLogout}>
            Déconnexion
          </button>
        ) : (
          <>
            {onAdmin && (
              <button
                type="button"
                className="admin-btn"
                onClick={onAdmin}
                aria-label="Connexion administrateur"
                title="Connexion administrateur"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span>Admin</span>
              </button>
            )}

            <button type="button" className="login-btn" onClick={onLogin}>
              Connexion
            </button>

            <button type="button" className="register-btn" onClick={onRegister}>
              Inscription
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;