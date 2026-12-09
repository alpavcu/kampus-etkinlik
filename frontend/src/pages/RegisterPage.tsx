import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as apiRegister } from "../api/auth-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || submittingRef.current) return;

    const found: RegisterErrors = {};

    if (name.trim().length < 3) {
      found.name = "Ad Soyad en az 3 karakter olmalı.";
    }
    if (!email.includes("@")) {
      found.email = "Geçerli bir e-posta girin.";
    }
    if (password.length < 6) {
      found.password = "Şifre en az 6 karakter olmalı.";
    }
    if (password2 !== password) {
      found.password2 = "Şifreler aynı değil.";
    }

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    setApiError("");
    try {
      await apiRegister({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="form-kapsayici">
      <h2>Kayıt Ol</h2>

      {apiError && (
        <p role="alert" className="mesaj-hata-kutu">
          {apiError}
        </p>
      )}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form-grup">
          <label htmlFor="name">Ad Soyad</label>
          <input
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ali Veli"
            aria-invalid={errors.name ? true : undefined}
          />
          {errors.name && <span className="hata-metni">{errors.name}</span>}
        </div>

        <div className="form-grup">
          <label htmlFor="email">E-posta</label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ali@kampus.edu.tr"
            aria-invalid={errors.email ? true : undefined}
          />
          {errors.email && <span className="hata-metni">{errors.email}</span>}
        </div>

        <div className="form-grup">
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
            aria-invalid={errors.password ? true : undefined}
          />
          {errors.password && (
            <span className="hata-metni">{errors.password}</span>
          )}
        </div>

        <div className="form-grup">
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input
            id="password2"
            name="password2"
            type="password"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            placeholder="••••••"
            aria-invalid={errors.password2 ? true : undefined}
          />
          {errors.password2 && (
            <span className="hata-metni">{errors.password2}</span>
          )}
        </div>

        <button
          type="submit"
          className="buton-birincil"
          disabled={submitting}
        >
          {submitting ? "Kaydediliyor..." : "Kayıt ol"}
        </button>
      </form>

      <div style={{ marginTop: "var(--bosluk-m)" }}>
        <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
      </div>
    </div>
  );
}
