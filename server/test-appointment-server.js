/**
 * SIMPLE APPOINTMENT API TEST SERVER
 * Basic Express server to test appointment endpoints
 */

import express from 'express';
import cors from 'cors';
import appointmentRoutes from './src/routes/appointments.js';

const app = express();
const PORT = 5002; // Use different port to avoid conflicts

// Basic middleware
app.use(cors());
app.use(express.json());

// Basic logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Appointment routes
app.use('/api/appointments', appointmentRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Appointment API Test Server',
    endpoints: {
      health: '/health',
      appointments: '/api/appointments',
      calendar: '/api/appointments?view=calendar',
      statistics: '/api/appointments/statistics/overview',
      availability: '/api/appointments/availability/:doctorId?date=YYYY-MM-DD'
    },
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 Appointment API Test Server');
  console.log('================================');
  console.log(`🌐 Server: http://localhost:${PORT}`);
  console.log(`💚 Health: http://localhost:${PORT}/health`);
  console.log(`📅 Appointments: http://localhost:${PORT}/api/appointments`);
  console.log(`📊 Statistics: http://localhost:${PORT}/api/appointments/statistics/overview`);
  console.log('================================\n');
});

export default app;