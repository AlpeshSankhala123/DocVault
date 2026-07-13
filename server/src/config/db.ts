import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<void> => {
  let uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/docvault';

  if (process.env.USE_MEMORY_DB === 'true') {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Using in-memory MongoDB (dev mode)');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
};
