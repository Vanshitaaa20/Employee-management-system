require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// One-time seed endpoint for hosts without shell access (e.g. Render free tier).
// Protected by SEED_SECRET env var — only works if it's set and matches.
// Remove this route (or unset SEED_SECRET) after seeding once.
app.post('/api/_seed', async (req, res) => {
  try {
    if (!process.env.SEED_SECRET || req.headers['x-seed-secret'] !== process.env.SEED_SECRET) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const Employee = require('./models/Employee');
    const existing = await Employee.countDocuments({});
    if (existing > 0) {
      return res.json({ message: 'Database already has data, skipping seed.', count: existing });
    }

    const superAdmin = await Employee.create({
      employeeId: 'EMP001', name: 'Alice Admin', email: 'admin@ems.com', phone: '9999999999',
      password: 'Admin@123', department: 'Executive', designation: 'Super Admin',
      salary: 200000, joiningDate: new Date('2020-01-01'), role: 'super_admin', status: 'active',
    });
    const hr = await Employee.create({
      employeeId: 'EMP002', name: 'Henry HR', email: 'hr@ems.com', phone: '9888888888',
      password: 'Hr@12345', department: 'Human Resources', designation: 'HR Manager',
      salary: 90000, joiningDate: new Date('2021-03-15'), role: 'hr_manager', status: 'active',
      reportingManager: superAdmin._id,
    });
    const manager = await Employee.create({
      employeeId: 'EMP003', name: 'Mona Manager', email: 'manager@ems.com', phone: '9777777777',
      password: 'Manager@1', department: 'Engineering', designation: 'Engineering Manager',
      salary: 120000, joiningDate: new Date('2021-06-01'), role: 'employee', status: 'active',
      reportingManager: superAdmin._id,
    });
    await Employee.create({
      employeeId: 'EMP004', name: 'Eddie Employee', email: 'employee@ems.com', phone: '9666666666',
      password: 'Employee@1', department: 'Engineering', designation: 'Software Engineer',
      salary: 75000, joiningDate: new Date('2022-08-10'), role: 'employee', status: 'active',
      reportingManager: manager._id,
    });
    await Employee.create({
      employeeId: 'EMP005', name: 'Sara Support', email: 'sara@ems.com', phone: '9555555555',
      password: 'Sara@1234', department: 'Customer Support', designation: 'Support Specialist',
      salary: 55000, joiningDate: new Date('2023-01-20'), role: 'employee', status: 'inactive',
      reportingManager: hr._id,
    });

    res.json({ message: 'Seed complete' });
  } catch (err) {
    res.status(500).json({ message: 'Seed failed', error: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', employeeRoutes);

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ems')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;