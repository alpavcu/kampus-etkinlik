import axios from "axios";

export const TOKEN_KEY = "token";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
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
