import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { getErrorMessage } from "../../api/client";
import type { EventFormData, EventFormErrors } from "../../types/EventFormData";
import type { Category } from "../../types/campus-event";
import { validateEvent } from "../../utils/validate-event";

interface EventFormProps {
  initialData: EventFormData;
  submitText?: string;
  onSubmit: (data: EventFormData) => Promise<void> | void;
}

const CATEGORIES: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

export default function EventForm({
  initialData,
  submitText = "Kaydet",
  onSubmit,
}: EventFormProps) {
  const [data, setData] = useState<EventFormData>(initialData);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const submittingRef = useRef(false);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setData({
      ...data,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || submittingRef.current) return;

    const found = validateEvent(data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    setApiError("");
    try {
      await onSubmit(data);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {apiError && (
        <p role="alert" className="mesaj-hata-kutu">
          {apiError}
        </p>
      )}

      <div className="form-grup">
        <label htmlFor="title">Etkinlik Adı *</label>
        <input
          id="title"
          name="title"
          value={data.title}
          onChange={handleChange}
          placeholder="Örn. Kariyer Günleri 2026"
          maxLength={80}
          aria-invalid={errors.title ? true : undefined}
        />
        {errors.title && <span className="hata-metni">{errors.title}</span>}
      </div>

      <div className="form-grup">
        <label htmlFor="category">Kategori *</label>
        <select
          id="category"
          name="category"
          value={data.category}
          onChange={handleChange}
          aria-invalid={errors.category ? true : undefined}
        >
          <option value="">Seçiniz</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.category && (
          <span className="hata-metni">{errors.category}</span>
        )}
      </div>

      <div className="form-grup">
        <label htmlFor="date">Tarih *</label>
        <input
          id="date"
          name="date"
          type="date"
          value={data.date}
          onChange={handleChange}
          aria-invalid={errors.date ? true : undefined}
        />
        {errors.date && <span className="hata-metni">{errors.date}</span>}
      </div>

      <div className="form-grup">
        <label htmlFor="time">Saat *</label>
        <input
          id="time"
          name="time"
          type="time"
          value={data.time}
          onChange={handleChange}
          aria-invalid={errors.time ? true : undefined}
        />
        {errors.time && <span className="hata-metni">{errors.time}</span>}
      </div>

      <div className="form-grup">
        <label htmlFor="location">Yer *</label>
        <input
          id="location"
          name="location"
          value={data.location}
          onChange={handleChange}
          placeholder="Örn. A Blok Konferans Salonu"
          aria-invalid={errors.location ? true : undefined}
        />
        {errors.location && (
          <span className="hata-metni">{errors.location}</span>
        )}
      </div>

      <div className="form-grup">
        <label htmlFor="capacity">Kontenjan *</label>
        <input
          id="capacity"
          name="capacity"
          type="number"
          value={data.capacity}
          onChange={handleChange}
          placeholder="1–1000 arası"
          aria-invalid={errors.capacity ? true : undefined}
        />
        {errors.capacity && (
          <span className="hata-metni">{errors.capacity}</span>
        )}
      </div>

      <div className="form-grup">
        <label htmlFor="description">Açıklama *</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={data.description}
          onChange={handleChange}
          placeholder="Etkinlik açıklaması..."
          aria-invalid={errors.description ? true : undefined}
        />
        {errors.description && (
          <span className="hata-metni">{errors.description}</span>
        )}
      </div>

      <button
        type="submit"
        className="buton-birincil"
        disabled={submitting}
      >
        {submitting ? "Gönderiliyor..." : submitText}
      </button>
    </form>
  );
}
