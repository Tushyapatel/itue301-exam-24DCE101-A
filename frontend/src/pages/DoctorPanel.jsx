import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const DoctorPanel = () => {
  const { token, user } = useAuth();
  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments/${appointmentId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to update appointment status.');
        return;
      }

      setMessage(
        `Updated ${data.appointment.appointmentNo} to status "${data.appointment.status}".`
      );
    } catch {
      setError('Network error while updating appointment status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Consultation Panel</h1>
          <p className="page-subtitle">
            Welcome, {user?.name || 'Doctor'} — manage patient consultation progression
          </p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '640px' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Appointment Status Updates</h2>
        <p className="page-subtitle" style={{ marginBottom: '18px' }}>
          Progression workflow: booked → checked-in → in-consultation → completed.
        </p>

        {message && (
          <div className="alert alert-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleStatusUpdate} className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="appt-id">
              Appointment ID
            </label>
            <input
              id="appt-id"
              type="text"
              className="form-input"
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
              placeholder="Enter MongoDB Appointment _id"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="next-status">
              Next Status
            </label>
            <select
              id="next-status"
              className="form-select"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating…' : 'Update Appointment Status'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DoctorPanel;
