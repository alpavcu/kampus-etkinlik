import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { formatDate } from "../../utils/format-date";

interface EventCardProps {
  event: CampusEvent;
}

export default function EventCard({ event }: EventCardProps) {
  return (
    <article className="kart">
      <h3>{event.title}</h3>
      <p className="kategori">{event.category}</p>
      <p className="tarih">
        Tarih: {formatDate(event.date)}
        {event.time ? `, ${event.time}` : ""}
      </p>
      <p className="yer">Yer: {event.location}</p>
      <p className="kontenjan">Kontenjan: {event.capacity} kişi</p>
      <p className="aciklama">{event.description}</p>
      <Link to={`/events/${event._id}`} className="detay-link">
        Detayları gör
      </Link>
    </article>
  );
}
