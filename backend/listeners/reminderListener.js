const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

const registerReminderListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on('appointment-booked', (payload) => {
    try {
      const startTime = new Date().toISOString();
      console.log(
        `[REMINDER] start | ${startTime} | appointmentNo=${payload.appointmentNo} | doctor=${payload.doctorName} | date=${payload.date} | slot=${payload.timeSlot}`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done | ${doneTime} | SMS reminder simulated for ${payload.appointmentNo} (${payload.doctorName})`
          );
        } catch (innerErr) {
          console.error('[REMINDER] error in async callback:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[REMINDER] error:', err.message);
    }
  });
};

module.exports = registerReminderListener;
