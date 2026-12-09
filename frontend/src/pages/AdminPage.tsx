import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { formatDate } from "../utils/format-date";

export default function AdminPage() {
  const { user } = useAuth();
  const { events, loading, error, deleteEvent } = useEvents();
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, title: string) {
    if (deletingId) return;
    if (!window.confirm(`"${title}" silinsin mi?`)) return;

    setDeletingId(id);
    setActionError("");
    try {
      await deleteEvent(id);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section>
      <h2>Etkinlik Yönetimi</h2>
      <p>
        <Link to="/admin/new" className="buton-birincil">
          + Yeni etkinlik
        </Link>
      </p>

      {actionError && (
        <p role="alert" className="mesaj-hata-kutu">
          {actionError}
        </p>
      )}

      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p role="alert" className="mesaj-hata-kutu">
          {error}
        </p>
      ) : events.length === 0 ? (
        <p>Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              const isOwner = Boolean(
                user && String(event.owner) === String(user._id)
              );

              return (
                <tr key={event._id}>
                  <td data-baslik="Etkinlik">{event.title}</td>
                  <td data-baslik="Tarih">{formatDate(event.date)}</td>
                  <td data-baslik="Kategori">{event.category}</td>
                  <td data-baslik="İşlemler" className="islemler">
                    {isOwner ? (
                      <>
                        <Link
                          to={`/admin/${event._id}/edit`}
                          className="buton-duzenle"
                        >
                          Düzenle
                        </Link>
                        <button
                          type="button"
                          className="buton-sil"
                          disabled={deletingId === event._id}
                          onClick={() => handleDelete(event._id, event.title)}
                        >
                          {deletingId === event._id ? "Siliniyor..." : "Sil"}
                        </button>
                      </>
                    ) : (
                      <span>Başkasına ait</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
