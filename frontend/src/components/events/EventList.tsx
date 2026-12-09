import type { CampusEvent } from "../../types/campus-event";
import EventCard from "./EventCard";

interface EventListProps {
  events: CampusEvent[];
  emptyText?: string;
}

export default function EventList({
  events,
  emptyText = "Henüz etkinlik yok.",
}: EventListProps) {
  if (events.length === 0) {
    return <p className="bos-mesaj">{emptyText}</p>;
  }

  return (
    <>
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </>
  );
}
