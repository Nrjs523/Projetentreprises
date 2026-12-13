import { useEffect, useState } from "react";
import { get, post, put, patch, extractMessage } from "../../services/http";
import { getAccessToken } from "../../services/authService";
import "../../styles/booking.css";

const auth = () => ({ token: getAccessToken() });
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function useAppointments() {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");

  const load = () =>
    get("/services/appointments/", auth()).then((r) => {
      if (r.ok) setItems(r.data);
      else setMessage(extractMessage(r.data));
    });

  useEffect(() => {
    load();
    // Actualiser pour voir les nouvelles demandes et les réponses
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  return { items, message, setMessage, load };
}

const Badge = ({ a }) => <span className={`bk-badge ${a.status}`}>{a.status_label}</span>;

export function ProRequests() {
  const { items, message, setMessage, load } = useAppointments();

  const decide = async (id, status) => {
    setMessage("");
    const r = await patch(`/services/appointments/${id}/`, { status }, auth());
    if (!r.ok) setMessage(extractMessage(r.data));
    load();
  };

  return (
    <section className="bk-card">
      <h2>Demandes de rendez-vous</h2>
      {message && <p role="alert">{message}</p>}
      {items.length === 0 && <p>Aucune demande pour le moment.</p>}
      {items.map((a) => (
        <div className="bk-row" key={a.id}>
          <div>
            <strong>{a.client}</strong> ({a.phone || "-"})
            <div>{a.service}, le {a.date} à {a.time}</div>
          </div>
          {a.status === "pending" ? (
            <div className="bk-actions">
              <button type="button" className="bk-btn ok" onClick={() => decide(a.id, "confirmed")}>Accepter</button>
              <button type="button" className="bk-btn no" onClick={() => decide(a.id, "refused")}>Refuser</button>
            </div>
          ) : (
            <Badge a={a} />
          )}
        </div>
      ))}
    </section>
  );
}

export function ProHours() {
  const [hours, setHours] = useState({ start: "09:00", end: "17:00", days: [0, 1, 2, 3, 4] });
  const [message, setMessage] = useState("");

  useEffect(() => {
    get("/services/hours/", auth()).then((r) => {
      if (r.ok && r.data?.start) setHours(r.data);
      else if (r.ok) setMessage("Enregistrez vos horaires pour ouvrir les réservations.");
    });
  }, []);

  const toggle = (d) =>
    setHours({
      ...hours,
      days: hours.days.includes(d) ? hours.days.filter((x) => x !== d) : [...hours.days, d],
    });

  const save = async (e) => {
    e.preventDefault();
    const r = await put("/services/hours/", hours, auth());
    setMessage(r.ok ? "Horaires enregistrés." : extractMessage(r.data));
  };

  return (
    <form className="bk-card" onSubmit={save}>
      <h2>Horaires de travail</h2>
      {[["start", "Ouverture"], ["end", "Fermeture"]].map(([key, label]) => (
        <label key={key}>
          {label}
          <input type="time" required value={hours[key]} onChange={(e) => setHours({ ...hours, [key]: e.target.value })} />
        </label>
      ))}
      <div className="bk-grid">
        {DAYS.map((name, d) => (
          <button type="button" key={name} aria-pressed={hours.days.includes(d)} className="bk-chip" onClick={() => toggle(d)}>
            {name}
          </button>
        ))}
      </div>
      <button type="submit" className="bk-btn">Mettre à jour les horaires</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export function BookingPanel({ service }) {
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [version, setVersion] = useState(0);
  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    let active = true;
    setSlots(null);
    setTime("");
    if (date) {
      get(`/services/${service.id}/slots/?date=${date}`).then((r) => {
        if (!active) return;
        if (r.ok) setSlots(r.data);
        else setMessage(extractMessage(r.data));
      });
    }
    return () => {
      active = false;
    };
  }, [date, service.id, version]);

  const book = async () => {
    setSending(true);
    const r = await post("/services/appointments/", { service: service.id, date, time }, auth());
    setSending(false);
    setMessage(r.ok ? "Demande envoyée. En attente de la confirmation du professionnel." : extractMessage(r.data));
    setVersion(version + 1);
  };

  return (
    <div className="bk-card">
      <h2>Réserver : {service.name}</h2>
      <label>
        Date
        <input type="date" min={today} value={date} onChange={(e) => { setDate(e.target.value); setMessage(""); }} />
      </label>
      {slots?.length === 0 && <p>Aucun créneau disponible ce jour. Essayez une autre date.</p>}
      <div className="bk-grid">
        {slots?.map((s) => (
          <button type="button" key={s} aria-pressed={time === s} className="bk-chip" onClick={() => setTime(s)}>
            {s}
          </button>
        ))}
      </div>
      {time && (
        <button type="button" className="bk-btn" disabled={sending} onClick={book}>
          Confirmer le {date.split("-").reverse().join("/")} à {time}
        </button>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}

export function MyAppointments() {
  const { items, message } = useAppointments();

  return (
    <section className="bk-card bk-center">
      <h2>Mes rendez-vous</h2>
      {message && <p role="alert">{message}</p>}
      {items.length === 0 && <p>Aucun rendez-vous. Choisissez un professionnel ci-dessous.</p>}
      {items.map((a) => (
        <div className="bk-row" key={a.id}>
          <div>
            <strong>{a.service}</strong> chez {a.company}
            <div>{a.date} à {a.time}</div>
          </div>
          <Badge a={a} />
        </div>
      ))}
    </section>
  );
}