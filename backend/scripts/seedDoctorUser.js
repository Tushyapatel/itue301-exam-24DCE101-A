require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedDoctorUser = async () => {
  try {
    await connectDB();

    const email = process.env.SEED_DOCTOR_EMAIL || 'doctor@medislot.com';
    const password = process.env.SEED_DOCTOR_PASSWORD || 'Doctor@123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const doctorUser = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: 'Dr. Ananya Sharma',
          email,
          password: hashedPassword,
          phone: '9876500001',
          role: 'doctor',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log(`Doctor account ready: ${doctorUser.email} (role: ${doctorUser.role})`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding doctor user:', err.message);
    process.exit(1);
  }
};

seedDoctorUser();
