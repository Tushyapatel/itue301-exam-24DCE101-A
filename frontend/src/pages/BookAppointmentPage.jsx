import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getTodayISO = () => new Date().toISOString().split('T')[0];

const BookAppointmentPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable) || data.doctors[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        } else {
          setError('Unable to load doctors list.');
        }
      } catch {
        setError('Unable to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Derive payable fee during rendering (never stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointment(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to book appointment.');
        return;
      }

      setBookedAppointment(data.appointment);
    } catch {
      setError('Network error while booking appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">Select a specialist, date, and preferred consultation slot</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {bookedAppointment && (
        <div className="alert alert-success" role="status">
          Appointment confirmed! Your booking number is{' '}
          <strong>{bookedAppointment.appointmentNo}</strong>.
        </div>
      )}

      <div className="booking-layout">
        <div className="card">
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="doctor">
                Doctor
              </label>
              <select
                id="doctor"
                className="form-select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                disabled={loadingDoctors}
                required
              >
                {loadingDoctors && <option value="">Loading doctors…</option>}
                {!loadingDoctors &&
                  doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="date">
                Appointment Date
              </label>
              <input
                id="date"
                type="date"
                className="form-input"
                value={date}
                min={getTodayISO()}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="timeSlot">
                Time Slot
              </label>
              <select
                id="timeSlot"
                className="form-select"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="visitType">
                Visit Type
              </label>
              <select
                id="visitType"
                className="form-select"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-Person Consultation</option>
                <option value="video">Video Consultation (20% off)</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || loadingDoctors || !doctorId}
            >
              {submitting ? 'Booking…' : 'Confirm Appointment'}
            </button>
          </form>
        </div>

        <aside className="fee-summary-box">
          <h3>Payable Fee Summary</h3>
          <p className="page-subtitle">
            {selectedDoctor
              ? `${selectedDoctor.name} (${selectedDoctor.specialization})`
              : 'Select a doctor to view fee'}
          </p>
          <div className="fee-amount">₹{payableFee}</div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {visitType === 'video'
              ? 'Video consultation rate: 80% of standard consultation fee (rounded to nearest rupee).'
              : 'Standard in-person clinic consultation fee.'}
          </p>
        </aside>
      </div>
    </div>
  );
};

export default BookAppointmentPage;
