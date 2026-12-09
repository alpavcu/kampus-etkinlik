import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getUpcomingEvents } from "../api/event-service";
import EventList from "../components/events/EventList";
import type { CampusEvent } from "../types/campus-event";

export default function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getUpcomingEvents()
      .then((data) => {
        if (!cancelled) {
          setEvents(data.slice(0, 2));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p role="alert" className="mesaj-hata-kutu">
          {error}
        </p>
      ) : (
        <section className="etkinlik-izgara etkinlik-izgara-2">
          <EventList events={events} emptyText="Henüz etkinlik yok." />
        </section>
      )}

      <p>
        <Link className="tum-etkinlikler-link buton" to="/events">
          Tüm etkinlikleri gör →
        </Link>
      </p>
    </section>
  );
}
