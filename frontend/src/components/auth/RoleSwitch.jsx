function RoleSwitch({ active, onChange, withAdmin = false }) {
  const options = [
    { role: "client", label: "Client" },
    { role: "professional", label: "Professionnel" },
  ];

  // L'administrateur a seulement la connexion, pas d'inscription
  if (withAdmin) {
    options.push({ role: "admin", label: "Admin" });
  }

  return (
    <div className="role-switch" role="tablist" aria-label="Type de compte">
      {options.map(({ role, label }) => (
        <button
          key={role}
          type="button"
          role="tab"
          aria-selected={active === role}
          className={`role-switch-btn${active === role ? " active" : ""}`}
          onClick={() => active !== role && onChange(role)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default RoleSwitch;