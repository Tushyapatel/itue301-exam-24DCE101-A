require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');

const DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Patel',
    specialization: 'Cardiology',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Deshmukh',
    specialization: 'Dermatology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Joshi',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: false,
  },
];

const seedDoctors = async () => {
  try {
    await connectDB();

    for (const doc of DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: doc.name },
        { $set: doc },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const total = await Doctor.countDocuments();
    console.log(`Seeded doctors successfully. Total doctors in DB: ${total}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding doctors:', err.message);
    process.exit(1);
  }
};

seedDoctors();
