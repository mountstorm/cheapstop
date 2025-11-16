import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import searchRoutes from './routes/search.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', searchRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'CheapStop API is running!' });
});

app.listen(PORT, () => {
  console.log(`🚀 CheapStop server running on http://localhost:${PORT}`);
  console.log(`🔍 Ready to find the cheapest deals!`);
});
