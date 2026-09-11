import express from 'express';
import cors from 'cors';
import session from 'express-session';
import dotenv from 'dotenv';
import garminRoutes from './routes/garmin.routes';
import { getGarminMcpService } from './services/garminMcp.service';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'garmin-training-backend' });
});

// API routes
app.use('/api/garmin', garminRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  const mcpService = getGarminMcpService();
  mcpService.cleanup();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  const mcpService = getGarminMcpService();
  mcpService.cleanup();
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log('\n   Available endpoints:');
  console.log(`   GET  /health`);
  console.log(`   POST /api/garmin/init`);
  console.log(`   GET  /api/garmin/activities?start=YYYY-MM-DD&end=YYYY-MM-DD`);
  console.log(`   GET  /api/garmin/stats?date=YYYY-MM-DD`);
  console.log(`   GET  /api/garmin/training-readiness`);
  console.log(`   GET  /api/garmin/sleep?date=YYYY-MM-DD`);
  console.log(`   GET  /api/garmin/hrv`);
  console.log(`   POST /api/garmin/upload-workout`);
});
