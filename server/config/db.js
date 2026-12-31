import mongoose from 'mongoose';

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return true;
  } catch (error) {
    console.error('MongoDB connection failed.');
    console.error('Start local MongoDB or configure MONGO_URI in server/.env with a valid MongoDB Atlas connection string.');
    console.error(error.message);
    return false;
  }
}

