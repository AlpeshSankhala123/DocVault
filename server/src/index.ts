import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import { seedDatabase } from './seed';
import apiRoutes from './routes/apiRoutes';

const app = express();
const PORT = process.env.PORT || 5003;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5175' }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'DocVault API' }));
app.use('/api', apiRoutes);

const start = async () => {
  await connectDB();
  if (process.env.USE_MEMORY_DB === 'true') {
    const { User } = await import('./models/User');
    if ((await User.countDocuments()) === 0) await seedDatabase();
  }
  app.listen(PORT, () => console.log(`DocVault API on port ${PORT}`));
};

start().catch(console.error);
