import { useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";
import { getEvents } from "../api/event-service";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import type { CampusEvent, Category } from "../types/campus-event";

const ALL_CATEGORIES: Category[] = [
  "Seminer",
  "Atölye",
  "Söyleşi",
  "Yarışma",
];

export default function EventsPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getEvents({ search: searchText, category })
      .then((data) => {
        if (!cancelled) {
          setEvents(data);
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
  }, [searchText, category]);

  const hasFilter = Boolean(searchText.trim() || category);
  const emptyText = hasFilter
    ? "Aramanıza uygun etkinlik bulunamadı."
    : "Henüz etkinlik yok.";

  return (
    <section>
      <h2>Tüm Kampüs Etkinlikleri</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={ALL_CATEGORIES}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />

      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p role="alert" className="mesaj-hata-kutu">
          {error}
        </p>
      ) : (
        <>
          <p id="sonuc">
            {events.length > 0 ? `${events.length} etkinlik listeleniyor.` : emptyText}
          </p>
          {events.length > 0 && (
            <section className="etkinlik-izgara etkinlik-izgara-3">
              <EventList events={events} emptyText={emptyText} />
            </section>
          )}
        </>
      )}
    </section>
  );
}
