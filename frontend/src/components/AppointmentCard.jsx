const STATUS_COLORS = {
  booked: { background: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { background: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { background: '#ffedd5', color: '#c2410c' },
  completed: { background: '#dcfce7', color: '#15803d' },
  cancelled: { background: '#f1f5f9', color: '#475569' },
};

const formatDateDDMMYYYY = (dateValue) => {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="appointment-card">
      <div className="appt-header">
        <span className="appt-no">{appointmentNo}</span>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-badge"
            style={{
              backgroundColor: badgeStyle.background,
              color: badgeStyle.color,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div>
        <h3 className="appt-doctor">{doctorName}</h3>
      </div>

      <div className="appt-details">
        <div>
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div>
          <span className="detail-label">Visit Type</span>
          <span className="detail-value">{visitType}</span>
        </div>
        <div>
          <span className="detail-label">Status</span>
          <span className="detail-value">{status}</span>
        </div>
      </div>

      <div className="appt-footer">
        <span className="appt-fee">₹{fee}</span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
