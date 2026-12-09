import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import EventForm from "../components/forms/EventForm";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { toInputDate } from "../utils/format-date";
import NotFoundPage from "./NotFoundPage";

export default function EditEventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();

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
        <Link to="/admin" className="buton-ikincil">
          ← Yönetime dön
        </Link>
      </div>
    );
  }

  if (!event) {
    return <NotFoundPage />;
  }

  const isOwner = Boolean(
    user && String(event.owner) === String(user._id)
  );

  if (!isOwner) {
    return (
      <div role="alert" className="mesaj-hata-kutu">
        <p className="hata-metin">Bu etkinlik size ait değil.</p>
        <Link to="/admin" className="buton-ikincil">
          ← Yönetime dön
        </Link>
      </div>
    );
  }

  return (
    <div className="form-kapsayici">
      <h2>Etkinlik Güncelle</h2>
      <EventForm
        initialData={{
          title: event.title,
          category: event.category,
          date: toInputDate(event.date),
          time: event.time,
          location: event.location,
          capacity: String(event.capacity),
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </div>
  );
}
