import { useEffect, useState } from "react";
import { api, getToken, setToken } from "./api/client";
import { Login } from "./components/Login";
import { PatientForm } from "./components/PatientForm";
import { PatientList } from "./components/PatientList";
import type { Patient, PatientInput, User } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      setBootstrapping(false);
      return;
    }
    api
      .me()
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setBootstrapping(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    refresh();
  }, [user]);

  async function refresh() {
    setError(null);
    try {
      setPatients(await api.listPatients());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    }
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setPatients([]);
  }

  async function handleSave(data: PatientInput) {
    if (editing) {
      await api.updatePatient(editing.id, data);
    } else {
      await api.createPatient(data);
    }
    setShowForm(false);
    setEditing(null);
    await refresh();
  }

  async function handleDelete(p: Patient) {
    if (!confirm(`Delete ${p.first_name} ${p.last_name}?`)) return;
    try {
      await api.deletePatient(p.id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (bootstrapping) {
    return (
      <div className="container">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Patients</h1>
          <div className="muted">
            {user.clinic ? user.clinic.name : "No clinic"} · signed in as{" "}
            {user.username}
          </div>
        </div>
        <div className="toolbar">
          {!showForm && (
            <button
              className="btn"
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              Add Patient
            </button>
          )}
          <button className="btn secondary" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>

      {error && <div className="card error">{error}</div>}

      {showForm && (
        <PatientForm
          initial={editing}
          onSubmit={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      <PatientList
        patients={patients}
        onEdit={(p) => {
          setEditing(p);
          setShowForm(true);
        }}
        onDelete={handleDelete}
      />
    </div>
  );
}
