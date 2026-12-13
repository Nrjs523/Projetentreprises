
// Carte décorative pour l'accueil et carte d'information
// pour l'espace professionnel.

function CalendarCard({
  icon,
  title,
  children,
  withLines = false,
}) {
  return (
    <div className="calendar-card">
      {/* Icône de la carte */}
      <div className="calendar-icon" aria-hidden="true">
        {icon}
      </div>

      {/* Titre */}
      <h2>{title}</h2>

      {/* Contenu dynamique */}
      <div className="calendar-card-content">
        {children}
      </div>

      {/* Lignes décoratives */}
      {withLines && (
        <div className="calendar-lines" aria-hidden="true">
          <div className="calendar-line"></div>
          <div className="calendar-line short"></div>
          <div className="calendar-line"></div>
        </div>
      )}
    </div>
  );
}

export default CalendarCard;
