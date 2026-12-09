import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth-routes.js';
import eventRoutes from './routes/event-routes.js';

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN
  })
);
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    time: new Date().toISOString(),
    student: '21210327744'
  });
});

// Auth and Event routes
app.use('/auth', authRoutes);
app.use('/events', eventRoutes);

// Catch-all 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Route not found'
    }
  });
});

// Global 500 error handler middleware
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({
    error: {
      message: 'Server error'
    }
  });
});

export default app;
