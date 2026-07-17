const Employee = require('../models/Employee');

// Fields an "employee" role is allowed to edit on their own profile
const EMPLOYEE_EDITABLE_FIELDS = ['phone', 'profileImage'];

// Helper: check if setting `managerId` as manager of `employeeId` would create a cycle
const wouldCreateCycle = async (employeeId, managerId) => {
  if (!managerId) return false;
  if (String(managerId) === String(employeeId)) return true;

  let current = await Employee.findOne({ _id: managerId, isDeleted: false });
  const visited = new Set();
  while (current) {
    if (String(current._id) === String(employeeId)) return true;
    if (visited.has(String(current._id))) break; // safety against pre-existing bad data
    visited.add(String(current._id));
    if (!current.reportingManager) break;
    current = await Employee.findOne({ _id: current.reportingManager, isDeleted: false });
  }
  return false;
};

// GET /api/employees  (list with search/filter/sort/pagination)
exports.getEmployees = async (req, res) => {
  try {
    const {
      search,
      department,
      role,
      status,
      sortBy = 'joiningDate',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const query = { isDeleted: false };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = { $regex: department, $options: 'i' };
    if (role) query.role = role;
    if (status) query.status = status;

    const allowedSortFields = ['joiningDate', 'name', 'salary', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'joiningDate';
    const sortOrder = order === 'asc' ? 1 : -1;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 10, 1);
    const skip = (pageNum - 1) * limitNum;

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate('reportingManager', 'name employeeId designation')
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Employee.countDocuments(query),
    ]);

    res.json({
      data: employees,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching employees', error: err.message });
  }
};

// GET /api/employees/:id
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false }).populate(
      'reportingManager',
      'name employeeId designation'
    );
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ data: employee });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching employee', error: err.message });
  }
};

// POST /api/employees  (Super Admin, HR Manager)
exports.createEmployee = async (req, res) => {
  try {
    const body = req.body;

    // HR cannot assign the super_admin role
    if (req.user.role === 'hr_manager' && body.role === 'super_admin') {
      return res.status(403).json({ message: 'HR Manager cannot assign Super Admin role' });
    }

    if (body.reportingManager) {
      const manager = await Employee.findOne({ _id: body.reportingManager, isDeleted: false });
      if (!manager) {
        return res.status(400).json({ message: 'Reporting manager not found' });
      }
    }

    const employee = await Employee.create(body);
    const safe = employee.toObject();
    delete safe.password;
    res.status(201).json({ data: safe });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Employee ID or Email already exists' });
    }
    res.status(400).json({ message: 'Error creating employee', error: err.message });
  }
};

// PUT /api/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findOne({ _id: id, isDeleted: false });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    let updates = { ...req.body };

    // Employee role: can only edit limited fields on their OWN profile
    if (req.user.role === 'employee') {
      if (String(req.user._id) !== String(id)) {
        return res.status(403).json({ message: 'You can only edit your own profile' });
      }
      const filtered = {};
      for (const field of EMPLOYEE_EDITABLE_FIELDS) {
        if (field in updates) filtered[field] = updates[field];
      }
      updates = filtered;
    }

    // HR cannot promote anyone to / from super_admin
    if (req.user.role === 'hr_manager') {
      if (updates.role === 'super_admin' || employee.role === 'super_admin') {
        return res.status(403).json({ message: 'HR Manager cannot modify Super Admin accounts' });
      }
    }

    // Prevent circular reporting when manager is changed
    if ('reportingManager' in updates && updates.reportingManager) {
      const cycle = await wouldCreateCycle(id, updates.reportingManager);
      if (cycle) {
        return res.status(400).json({ message: 'This would create a circular reporting structure' });
      }
    }

    // Never allow password updates through this generic route
    delete updates.password;

    Object.assign(employee, updates);
    await employee.save();

    const safe = employee.toObject();
    delete safe.password;
    res.json({ data: safe });
  } catch (err) {
    res.status(400).json({ message: 'Error updating employee', error: err.message });
  }
};

// DELETE /api/employees/:id  (Super Admin only - soft delete)
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    employee.isDeleted = true;
    employee.deletedAt = new Date();
    await employee.save();

    // Reassign direct reports' manager to null (or could bubble up to this employee's manager)
    await Employee.updateMany(
      { reportingManager: employee._id },
      { reportingManager: employee.reportingManager || null }
    );

    res.json({ message: 'Employee deleted (soft delete) successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting employee', error: err.message });
  }
};

// PATCH /api/employees/:id/manager
exports.assignManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { managerId } = req.body;

    const employee = await Employee.findOne({ _id: id, isDeleted: false });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    if (managerId) {
      const manager = await Employee.findOne({ _id: managerId, isDeleted: false });
      if (!manager) return res.status(400).json({ message: 'Manager not found' });

      const cycle = await wouldCreateCycle(id, managerId);
      if (cycle) {
        return res.status(400).json({ message: 'This would create a circular reporting structure' });
      }
    }

    employee.reportingManager = managerId || null;
    await employee.save();

    res.json({ message: 'Reporting manager updated', data: employee });
  } catch (err) {
    res.status(400).json({ message: 'Error assigning manager', error: err.message });
  }
};

// GET /api/employees/:id/reportees
exports.getReportees = async (req, res) => {
  try {
    const reportees = await Employee.find({
      reportingManager: req.params.id,
      isDeleted: false,
    }).select('name employeeId designation department status email');
    res.json({ data: reportees });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reportees', error: err.message });
  }
};

// GET /api/organization/tree - full hierarchy tree starting from top-level managers
exports.getOrgTree = async (req, res) => {
  try {
    const all = await Employee.find({ isDeleted: false }).select(
      'name employeeId designation department status reportingManager'
    );

    const byId = {};
    all.forEach((emp) => {
      byId[emp._id] = { ...emp.toObject(), children: [] };
    });

    const roots = [];
    all.forEach((emp) => {
      if (emp.reportingManager && byId[emp.reportingManager]) {
        byId[emp.reportingManager].children.push(byId[emp._id]);
      } else {
        roots.push(byId[emp._id]);
      }
    });

    res.json({ data: roots });
  } catch (err) {
    res.status(500).json({ message: 'Error building org tree', error: err.message });
  }
};

// GET /api/dashboard/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [total, active, inactive, departments] = await Promise.all([
      Employee.countDocuments({ isDeleted: false }),
      Employee.countDocuments({ isDeleted: false, status: 'active' }),
      Employee.countDocuments({ isDeleted: false, status: 'inactive' }),
      Employee.distinct('department', { isDeleted: false }),
    ]);

    const departmentCounts = await Employee.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalEmployees: total,
      activeEmployees: active,
      inactiveEmployees: inactive,
      departmentCount: departments.length,
      byDepartment: departmentCounts.map((d) => ({ department: d._id, count: d.count })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching dashboard stats', error: err.message });
  }
};
