import { useEffect, useState } from "react";
import type { Patient, PatientInput } from "../types";

interface Props {
  initial?: Patient | null;
  onSubmit: (data: PatientInput) => Promise<void>;
  onCancel: () => void;
}

const empty: PatientInput = {
  first_name: "",
  last_name: "",
  date_of_birth: "",
  email: "",
  phone: "",
};

export function PatientForm({ initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<PatientInput>(empty);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        first_name: initial.first_name,
        last_name: initial.last_name,
        date_of_birth: initial.date_of_birth ?? "",
        email: initial.email,
        phone: initial.phone,
      });
    } else {
      setForm(empty);
    }
  }, [initial]);

  function update<K extends keyof PatientInput>(key: K, value: PatientInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        date_of_birth: form.date_of_birth || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 style={{ marginTop: 0 }}>
        {initial ? "Edit Patient" : "Add Patient"}
      </h2>
      <div className="form-grid">
        <label>
          First name
          <input
            className="input"
            required
            value={form.first_name}
            onChange={(e) => update("first_name", e.target.value)}
          />
        </label>
        <label>
          Last name
          <input
            className="input"
            required
            value={form.last_name}
            onChange={(e) => update("last_name", e.target.value)}
          />
        </label>
        <label>
          Date of birth
          <input
            className="input"
            type="date"
            value={form.date_of_birth ?? ""}
            onChange={(e) => update("date_of_birth", e.target.value)}
          />
        </label>
        <label>
          Phone
          <input
            className="input"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </label>
        <label className="full">
          Email
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </label>
      </div>
      {error && <div className="error">{error}</div>}
      <div style={{ height: 12 }} />
      <div className="actions">
        <button className="btn" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
