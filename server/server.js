import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import bugRoutes from './routes/bugRoutes.js';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'BugTrack API' }));
app.use('/api/auth', authRoutes);
app.use('/api/bugs', bugRoutes);

app.use((req, res) => res.status(404).json({ message: 'API route not found' }));
app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'Server error' });
});

const port = process.env.PORT || 5000;
connectDB().then((connected) => {
  if (connected) {
    app.listen(port, () => console.log(`BugTrack server running at http://localhost:${port}`));
  } else {
    console.error(`BugTrack API was not started because MongoDB is unavailable.`);
  }
});
