import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import sheetRoutes from './routes/sheets.js';

dotenv.config();

// Activate Cloud Database Cluster Link
connectDB();

const app = express();

// Secure Request Pipeline Middleware
app.use(cors({ origin: 'http://localhost:5173' })); // Seamless cross-link connection to Vite frontend dev server
app.use(express.json());

// API Base Endpoints Layer Map
app.use('/api/auth', authRoutes);
app.use('/api/sheets', sheetRoutes);

// Health Check Entry Rule
app.get('/', (req, res) => res.send('🛡️ PrepAI System Core Backend operational.'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on workspace container port: http://localhost:${PORT}`));