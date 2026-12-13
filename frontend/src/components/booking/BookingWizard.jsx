import { useEffect, useState } from "react";
import { get, post, extractMessage } from "../../services/http";
import { getPublicCompanies, getPublicCompany } from "../../services/companyService";
import { getAccessToken } from "../../services/authService";
import "../../styles/prototype.css";

const STEPS = ["Entreprise & Service", "Date & Créneau", "Confirmation"];
const fr = (d) => d.split("-").reverse().join("/");

function BookingWizard({ onDone }) {
  const [step, setStep] = useState(1);
  const [companies, setCompanies] = useState([]);
  const [company, setCompany] = useState(null);
  const [service, setService] = useState(null);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    getPublicCompanies().then((r) => (r.ok ? setCompanies(r.data) : setMessage(extractMessage(r.data))));
  }, []);

  useEffect(() => {
    let active = true;
    setSlots(null);
    setTime("");
    if (service && date) {
      get(`/services/${service.id}/slots/?date=${date}&all=1`).then((r) => {
        if (!active) return;
        if (r.ok) setSlots(r.data);
        else setMessage(extractMessage(r.data));
      });
    }
    return () => {
      active = false;
    };
  }, [service, date]);

  const chooseCompany = async (id) => {
    setService(null);
    const r = await getPublicCompany(id);
    if (r.ok) setCompany(r.data);
    else setMessage(extractMessage(r.data));
  };

  const confirm = async () => {
    setSending(true);
    const r = await post("/services/appointments/", { service: service.id, date, time }, { token: getAccessToken() });
    setSending(false);
    if (r.ok) onDone();
    else setMessage(extractMessage(r.data));
  };

  return (
    <div className="pw-card">
      <div className="pw-steps">
        {STEPS.map((label, i) => (
          <button type="button" key={label} className={`pw-step${step === i + 1 ? " on" : ""}`} disabled={i + 1 > step} onClick={() => setStep(i + 1)}>
            <span>Étape {i + 1}</span>
            <p>{label}</p>
          </button>
        ))}
      </div>

      <div className="pw-body">
        {message && <p role="alert">{message}</p>}

        {step === 1 && (
          <>
            <div>
              <h2>1. Sélectionnez une entreprise validée</h2>
              <div className="pw-grid2">
                {companies.map((c) => (
                  <button type="button" key={c.id} className={`pw-choice${company?.id === c.id ? " on" : ""}`} onClick={() => chooseCompany(c.id)}>
                    <span className="pw-icon">{c.company_name.charAt(0).toUpperCase()}</span>
                    <span>
                      <strong>{c.company_name}</strong>
                      <br />
                      <span className="pw-muted">{c.sector} • {c.city}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            {company && (
              <div>
                <h2>2. Choisissez la prestation souhaitée</h2>
                {company.services.length === 0 && <p>Aucun service publié.</p>}
                <div className="pw-grid3">
                  {company.services.map((s) => (
                    <button type="button" key={s.id} className={`pw-choice col${service?.id === s.id ? " on" : ""}`} onClick={() => setService(s)}>
                      <strong>{s.name}</strong>
                      <span className="pw-muted"><i className="fa-regular fa-clock" /> Durée : {s.duration} min</span>
                      <span className="pw-price">{s.price} DT</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="pw-row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="pw-primary" disabled={!service} onClick={() => setStep(2)}>
                Continuer vers les créneaux <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="pw-summary pw-row">
              <div>
                <p className="pw-muted">Prestation sélectionnée :</p>
                <strong>{company.company_name} — <span style={{ color: "#4f46e5" }}>{service.name} ({service.price} DT)</span></strong>
              </div>
              <button type="button" className="pw-ghost" onClick={() => setStep(1)}>Modifier</button>
            </div>
            <div className="pw-date">
              <div>
                <label htmlFor="pw-day">Choisir une date</label>
                <input id="pw-day" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
                <p className="pw-muted"><i className="fa-solid fa-circle-info" /> Les créneaux indisponibles sont automatiquement grisés.</p>
              </div>
              <div>
                <span className="pw-label">{date ? `Créneaux disponibles le ${fr(date)}` : "Choisissez d'abord une date"}</span>
                {slots?.all.length === 0 && <p className="pw-muted">Le professionnel ne travaille pas ce jour.</p>}
                <div className="pw-slots">
                  {slots?.all.map((s) => (
                    <button type="button" key={s} className={`pw-slot${time === s ? " on" : ""}`} disabled={!slots.free.includes(s)} onClick={() => setTime(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="pw-row">
              <button type="button" className="pw-ghost" onClick={() => setStep(1)}><i className="fa-solid fa-arrow-left" /> Retour</button>
              <button type="button" className="pw-primary" disabled={!time} onClick={() => { setMessage(""); setStep(3); }}>
                Vérifier la réservation <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <div className="pw-recap">
            <div style={{ textAlign: "center" }}>
              <h2><i className="fa-solid fa-calendar-check" style={{ color: "#059669" }} /> Récapitulatif de votre rendez-vous</h2>
              <p className="pw-muted">Vérifiez les informations avant de valider votre demande</p>
            </div>
            <div className="pw-summary">
              <div className="pw-row"><span>Établissement :</span><strong>{company.company_name}</strong></div>
              <div className="pw-row"><span>Prestation :</span><strong>{service.name}</strong></div>
              <div className="pw-row"><span>Date & Heure :</span><strong style={{ color: "#4338ca" }}>{fr(date)} à {time}</strong></div>
              <div className="pw-row"><span>Tarif estimé :</span><strong>{service.price} DT ({service.duration} min)</strong></div>
            </div>
            <div className="pw-grid2">
              <button type="button" className="pw-ghost" onClick={() => setStep(2)}>Modifier l'horaire</button>
              <button type="button" className="pw-primary green" disabled={sending} onClick={confirm}>
                <i className="fa-solid fa-check" /> Confirmer le RDV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingWizard;