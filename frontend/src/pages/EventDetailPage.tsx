import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import EventDetail from "../components/events/EventDetail";
import type { CampusEvent } from "../types/campus-event";
import NotFoundPage from "./NotFoundPage";

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("Kayıt bulunamadı.");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");
    setEvent(null);

    getEventById(id)
      .then((data) => {
        if (!cancelled) {
          setEvent(data);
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
  }, [id]);

  if (loading) {
    return <p>Yükleniyor...</p>;
  }

  if (error) {
    return (
      <div role="alert" className="mesaj-hata-kutu">
        <p className="hata-metin">{error}</p>
        <Link to="/events" className="buton-ikincil">
          ← Listeye dön
        </Link>
      </div>
    );
  }

  if (!event) {
    return <NotFoundPage />;
  }

  return (
    <section>
      <h2>{event.title}</h2>
      <EventDetail event={event} />
    </section>
  );
}
