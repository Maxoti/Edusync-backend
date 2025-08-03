const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// ✅ Route Imports
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const dashboardRoutes = require('./routes/dashboard');
const feesRoutes = require('./routes/fees');
const loginLogsRoutes = require('./routes/Loginlogs');
const mpesaRoutes = require('./routes/mpesa');
const smsRoutes = require('./routes/sms');
const studentRoutes = require('./routes/student');
const teacherRoutes = require('./routes/teacherReg');
const teacherAttendanceRoutes = require('./routes/teacherAttendance');
const teacherPerformanceRoutes = require('./routes/teacherPerformance');
const studentAttendanceRoutes = require('./routes/studentAttendance');
const parentAuthRoutes = require('./routes/parentAuth');

// ✅ Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/loginlogs', loginLogsRoutes);
app.use('/api/mpesa', mpesaRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/teacher-attendance', teacherAttendanceRoutes);
app.use('/api/teacher-performance', teacherPerformanceRoutes);
app.use('/api/student-attendance', studentAttendanceRoutes);
app.use('/api/parent', parentAuthRoutes);

// ✅ Health Check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  });
});

// ✅ Default Info Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'EduSync Minimal API Test',
    endpoints: [
      'GET /health',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/teachers',
      'POST /api/teachers/register',
      '... and more'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
