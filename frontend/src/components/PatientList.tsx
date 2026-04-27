import type { Patient } from "../types";

interface Props {
  patients: Patient[];
  onEdit: (p: Patient) => void;
  onDelete: (p: Patient) => void;
}

export function PatientList({ patients, onEdit, onDelete }: Props) {
  if (patients.length === 0) {
    return (
      <div className="card">
        <p className="muted">No patients yet. Click “Add Patient” to start.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>DOB</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Appointments</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td>
                {p.first_name} {p.last_name}
              </td>
              <td>{p.date_of_birth ?? "—"}</td>
              <td>{p.email || "—"}</td>
              <td>{p.phone || "—"}</td>
              <td>
                {p.appointments.length === 0 ? (
                  <span className="muted">none</span>
                ) : (
                  <ul className="appt-list">
                    {p.appointments.map((a) => (
                      <li key={a.id}>
                        {new Date(a.scheduled_for).toLocaleString()} —{" "}
                        {a.reason || "Visit"}{" "}
                        {a.clinicians.length > 0 && (
                          <span className="muted">
                            (
                            {a.clinicians
                              .map((c) => `${c.first_name} ${c.last_name}`)
                              .join(", ")}
                            )
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </td>
              <td>
                <div className="actions">
                  <button className="btn secondary" onClick={() => onEdit(p)}>
                    Edit
                  </button>
                  <button className="btn danger" onClick={() => onDelete(p)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
