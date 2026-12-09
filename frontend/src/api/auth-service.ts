import apiClient from "./client";
import type { User } from "../types/campus-event";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export async function register(payload: RegisterPayload): Promise<User> {
  const res = await apiClient.post<User>("/auth/register", payload);
  return res.data;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("/auth/login", payload);
  return res.data;
}

export async function getCurrentUser(): Promise<User> {
  const res = await apiClient.get<User>("/auth/me");
  return res.data;
}
