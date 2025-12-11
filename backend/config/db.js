const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/badminton_booking', {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    console.log('Running in MOCK MODE - data will not persist');
    isConnected = false;
  }
};

const isDBConnected = () => isConnected;

module.exports = { connectDB, isDBConnected };
