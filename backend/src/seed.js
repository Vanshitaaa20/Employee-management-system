require('dotenv').config();
const mongoose = require('mongoose');
const Employee = require('./models/Employee');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ems');
  console.log('Connected. Seeding...');

  await Employee.deleteMany({});

  const superAdmin = await Employee.create({
    employeeId: 'EMP001',
    name: 'Alice Admin',
    email: 'admin@ems.com',
    phone: '9999999999',
    password: 'Admin@123',
    department: 'Executive',
    designation: 'Super Admin',
    salary: 200000,
    joiningDate: new Date('2020-01-01'),
    role: 'super_admin',
    status: 'active',
  });

  const hr = await Employee.create({
    employeeId: 'EMP002',
    name: 'Henry HR',
    email: 'hr@ems.com',
    phone: '9888888888',
    password: 'Hr@12345',
    department: 'Human Resources',
    designation: 'HR Manager',
    salary: 90000,
    joiningDate: new Date('2021-03-15'),
    role: 'hr_manager',
    status: 'active',
    reportingManager: superAdmin._id,
  });

  const manager = await Employee.create({
    employeeId: 'EMP003',
    name: 'Mona Manager',
    email: 'manager@ems.com',
    phone: '9777777777',
    password: 'Manager@1',
    department: 'Engineering',
    designation: 'Engineering Manager',
    salary: 120000,
    joiningDate: new Date('2021-06-01'),
    role: 'employee',
    status: 'active',
    reportingManager: superAdmin._id,
  });

  await Employee.create({
    employeeId: 'EMP004',
    name: 'Eddie Employee',
    email: 'employee@ems.com',
    phone: '9666666666',
    password: 'Employee@1',
    department: 'Engineering',
    designation: 'Software Engineer',
    salary: 75000,
    joiningDate: new Date('2022-08-10'),
    role: 'employee',
    status: 'active',
    reportingManager: manager._id,
  });

  await Employee.create({
    employeeId: 'EMP005',
    name: 'Sara Support',
    email: 'sara@ems.com',
    phone: '9555555555',
    password: 'Sara@1234',
    department: 'Customer Support',
    designation: 'Support Specialist',
    salary: 55000,
    joiningDate: new Date('2023-01-20'),
    role: 'employee',
    status: 'inactive',
    reportingManager: hr._id,
  });

  console.log('Seed complete. Sample logins:');
  console.log('  Super Admin -> admin@ems.com / Admin@123');
  console.log('  HR Manager  -> hr@ems.com / Hr@12345');
  console.log('  Manager     -> manager@ems.com / Manager@1');
  console.log('  Employee    -> employee@ems.com / Employee@1');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
