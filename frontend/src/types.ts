export interface Clinic {
  id: number;
  name: string;
  address: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  clinic: Clinic | null;
}

export interface Clinician {
  id: number;
  first_name: string;
  last_name: string;
  role: string;
}

export interface Appointment {
  id: number;
  patient: number;
  scheduled_for: string;
  reason: string;
  clinicians: Clinician[];
}

export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  email: string;
  phone: string;
  appointments: Appointment[];
  created_at: string;
  updated_at: string;
}

export type PatientInput = Omit<
  Patient,
  "id" | "appointments" | "created_at" | "updated_at"
>;
