import { useState } from "react";

// Styles
import "./styles/home.css";
import "./styles/login.css";
import "./styles/register.css";
import "./styles/otp.css";
import "./styles/role-switch.css";

// Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ClientLoginPage from "./pages/ClientLoginPage";
import ClientRegisterPage from "./pages/ClientRegisterPage";
import ClientDashboardPage from "./pages/ClientDashboardPage";
import OtpPage from "./pages/OtpPage";
import ProDashboardPage from "./pages/ProDashboardPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminPendingCompaniesPage from "./pages/AdminPendingCompaniesPage";
import ServicesPage from "./pages/ServicesPage";
import CompanyServicesPage from "./pages/CompanyServicesPage";

// Services
import { getStoredUser, clearSession } from "./services/authService";

function App() {
  const storedUser = getStoredUser();
  const [user, setUser] = useState(storedUser);

  const [page, setPage] = useState(() => {
    if (!storedUser) return "connexion-client";
    return storedUser.role === "admin" ? "admin-espace" : "espace";
  });

  const [otp, setOtp] = useState({
    email: "",
    purpose: "",
    registrationData: null,
  });

  const [selectedCompanyId, setSelectedCompanyId] = useState(null);

  const goTo = (destination) => {
    setPage(destination || "connexion-client");
  };

  // Ouvrir la page d'un professionnel depuis l'espace client
  const openCompany = (companyId) => {
    setSelectedCompanyId(companyId);
    setPage("entreprise");
  };

  // Passer à la vérification OTP après le formulaire d'inscription
  const handleRegisterOtp = (registrationData) => {
    setOtp({
      email: registrationData.formData.email,
      purpose: "register",
      registrationData,
    });
    goTo("otp");
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    goTo("connexion-client");
  };

  const handleAdminLoginSuccess = (userData) => {
    if (!userData || userData.role !== "admin") {
      clearSession();
      setUser(null);
      goTo("connexion-client");
      return;
    }

    setUser(userData);
    goTo("admin-espace");
  };

  const loginClientPage = (
    <ClientLoginPage
      goTo={goTo}
      onLoginSuccess={(userData) => {
        setUser(userData);
        goTo("espace");
      }}
    />
  );

  switch (page) {
    case "entreprise":
      return (
        <CompanyServicesPage
          companyId={selectedCompanyId}
          goTo={goTo}
          user={user}
          onLogout={handleLogout}
        />
      );

    case "inscription":
      return <RegisterPage goTo={goTo} onOtpRequired={handleRegisterOtp} />;

    case "inscription-client":
      return (
        <ClientRegisterPage goTo={goTo} onOtpRequired={handleRegisterOtp} />
      );

    case "connexion":
      return (
        <LoginPage
          goTo={goTo}
          onOtpRequired={(email) => {
            setOtp({ email, purpose: "login", registrationData: null });
            goTo("otp");
          }}
        />
      );

    case "admin-login":
      return (
        <AdminLoginPage goTo={goTo} onLoginSuccess={handleAdminLoginSuccess} />
      );

    case "otp":
      return (
        <OtpPage
          {...otp}
          goTo={goTo}
          onLoginSuccess={(userData) => {
            setUser(userData);
            goTo("espace");
          }}
        />
      );

    case "espace":
      if (!user || user.role === "admin") {
        return loginClientPage;
      }

      if (user.role === "client") {
        return (
          <ClientDashboardPage
            user={user}
            onLogout={handleLogout}
            goTo={goTo}
            onOpenCompany={openCompany}
          />
        );
      }

      return (
        <ProDashboardPage user={user} onLogout={handleLogout} goTo={goTo} />
      );

    case "services":
      if (!user || user.role !== "professional") {
        return loginClientPage;
      }

      return <ServicesPage user={user} goTo={goTo} onLogout={handleLogout} />;

    case "admin-espace":
      if (!user || user.role !== "admin") {
        return loginClientPage;
      }

      return <AdminPendingCompaniesPage onLogout={handleLogout} />;

    case "connexion-client":
    default:
      return loginClientPage;
  }
}

export default App;