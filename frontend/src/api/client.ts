import type { Patient, PatientInput, User } from "../types";

const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ??
  "http://localhost:8000/api";

const TOKEN_KEY = "auth_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Token ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const detail =
      (data && (data.detail || JSON.stringify(data))) ||
      `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return data as T;
}

export const api = {
  login(username: string, password: string) {
    return request<{ token: string; user: User }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },
  me() {
    return request<User>("/auth/me/");
  },
  listPatients() {
    return request<Patient[]>("/patients/");
  },
  createPatient(payload: PatientInput) {
    return request<Patient>("/patients/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  updatePatient(id: number, payload: PatientInput) {
    return request<Patient>(`/patients/${id}/`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  deletePatient(id: number) {
    return request<void>(`/patients/${id}/`, { method: "DELETE" });
  },
};
