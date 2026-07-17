process.env.JWT_SECRET = 'test_secret';
process.env.JWT_EXPIRES_IN = '1h';

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const request = require('supertest');
const express = require('express');

const Employee = require('../models/Employee');
const authRoutes = require('../routes/authRoutes');
const employeeRoutes = require('../routes/employeeRoutes');

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api', employeeRoutes);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(async () => {
  await Employee.deleteMany({});
});

const createAdmin = async () => {
  return Employee.create({
    employeeId: 'EMP001',
    name: 'Admin User',
    email: 'admin@test.com',
    phone: '9000000000',
    password: 'Admin@123',
    department: 'Executive',
    designation: 'Super Admin',
    salary: 100000,
    joiningDate: new Date('2022-01-01'),
    role: 'super_admin',
    status: 'active',
  });
};

describe('Auth', () => {
  test('logs in with correct credentials', async () => {
    await createAdmin();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'Admin@123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('admin@test.com');
  });

  test('rejects incorrect password', async () => {
    await createAdmin();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'wrongpass' });

    expect(res.status).toBe(401);
  });

  test('rejects missing fields with validation error', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com' });
    expect(res.status).toBe(400);
  });
});

describe('Employee CRUD & RBAC', () => {
  let token;

  beforeEach(async () => {
    await createAdmin();
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'Admin@123' });
    token = login.body.token;
  });

  test('creates a new employee as super admin', async () => {
    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employeeId: 'EMP002',
        name: 'Jane Doe',
        email: 'jane@test.com',
        phone: '9111111111',
        password: 'Jane@1234',
        department: 'Engineering',
        designation: 'Developer',
        salary: 80000,
        joiningDate: '2023-01-15',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('jane@test.com');
    expect(res.body.data.password).toBeUndefined();
  });

  test('rejects employee creation without auth token', async () => {
    const res = await request(app).post('/api/employees').send({ name: 'No Auth' });
    expect(res.status).toBe(401);
  });

  test('prevents circular reporting manager assignment', async () => {
    const empA = await Employee.create({
      employeeId: 'EMP010',
      name: 'A',
      email: 'a@test.com',
      phone: '9000000001',
      password: 'Pass@123',
      department: 'Eng',
      designation: 'Dev',
      salary: 50000,
      joiningDate: new Date(),
    });
    const empB = await Employee.create({
      employeeId: 'EMP011',
      name: 'B',
      email: 'b@test.com',
      phone: '9000000002',
      password: 'Pass@123',
      department: 'Eng',
      designation: 'Dev',
      salary: 50000,
      joiningDate: new Date(),
      reportingManager: empA._id,
    });

    // Try making A report to B, which would create a cycle (A -> B -> A)
    const res = await request(app)
      .patch(`/api/employees/${empA._id}/manager`)
      .set('Authorization', `Bearer ${token}`)
      .send({ managerId: empB._id });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/circular/i);
  });

  test('soft deletes an employee instead of removing from DB', async () => {
    const emp = await Employee.create({
      employeeId: 'EMP020',
      name: 'ToDelete',
      email: 'todelete@test.com',
      phone: '9000000003',
      password: 'Pass@123',
      department: 'Eng',
      designation: 'Dev',
      salary: 50000,
      joiningDate: new Date(),
    });

    const res = await request(app)
      .delete(`/api/employees/${emp._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);

    const stillInDb = await Employee.findById(emp._id);
    expect(stillInDb).not.toBeNull();
    expect(stillInDb.isDeleted).toBe(true);
  });
});
