const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS } = require('../models/Appointment');

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId.',
    });
  }

  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date is required.',
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date format.',
    });
  }

  // Normalize to YYYY-MM-DD UTC for date-only past check
  const appointmentDay = new Date(
    Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
  );
  const now = new Date();
  const todayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (appointmentDay < todayUTC) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid visitType. Allowed values: in-person, video.',
    });
  }

  // Attach normalized UTC midnight date for consistent storage & unique index matching
  req.normalizedAppointmentDate = appointmentDay;
  return next();
};

module.exports = validateAppointment;
