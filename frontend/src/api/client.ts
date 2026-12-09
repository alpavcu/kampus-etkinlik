import axios from "axios";

export const TOKEN_KEY = "token";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
});

apiClient.interceptors.request.use((config) => {
  // Without a configured backend URL, Axios would request the Vercel
  // frontend itself. Its HTML fallback is not an API response.
  if (!apiBaseUrl) {
    return Promise.reject(
      new Error("API bağlantısı yapılandırılmamış. VITE_API_BASE_URL eksik.")
    );
  }

  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface ErrorOptions {
  login?: boolean;
}

export function getErrorMessage(
  err: unknown,
  options?: ErrorOptions
): string {
  if (err instanceof Error && err.message.includes("VITE_API_BASE_URL")) {
    return "API bağlantısı yapılandırılmamış. Site yöneticisiyle iletişime geçin.";
  }

  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return "Sunucuya ulaşılamadı.";
    }

    const { status, data } = err.response;
    if (status === 401) {
      return options?.login
        ? "E-posta ya da şifre hatalı."
        : "Giriş yapmalısınız.";
    }
    if (status === 403) {
      return "Bu etkinlik size ait değil.";
    }
    if (status === 404) {
      return "Kayıt bulunamadı.";
    }
    if (status === 409) {
      return "Bu e-posta zaten kayıtlı.";
    }

    const serverMessage =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as { error?: { message?: unknown } }).error?.message ===
        "string"
        ? (data as { error: { message: string } }).error.message
        : "";

    if (serverMessage) {
      return serverMessage;
    }
  }

  return "Bir hata oluştu.";
}

export default apiClient;
