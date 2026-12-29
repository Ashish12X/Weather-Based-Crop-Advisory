import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async (uri = env.mongoUri) => {
  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });
  return connection;
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
