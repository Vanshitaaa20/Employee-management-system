const express = require('express');
const multer = require('multer');
const router = express.Router();

const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  assignManager,
  getReportees,
  getOrgTree,
  getDashboardStats,
} = require('../controllers/employeeController');
const { importCSV } = require('../controllers/importController');
const { protect, authorize } = require('../middleware/auth');
const {
  employeeCreateRules,
  employeeUpdateRules,
  handleValidation,
} = require('../middleware/validators');

const upload = multer({ storage: multer.memoryStorage() });

// All routes below require authentication
router.use(protect);

// Dashboard & org endpoints
router.get('/dashboard/stats', getDashboardStats);
router.get('/organization/tree', getOrgTree);

// Employee CRUD
router.get('/employees', getEmployees);
router.get('/employees/:id', getEmployeeById);
router.get('/employees/:id/reportees', getReportees);

router.post(
  '/employees',
  authorize('super_admin', 'hr_manager'),
  employeeCreateRules,
  handleValidation,
  createEmployee
);

router.post(
  '/employees/import',
  authorize('super_admin', 'hr_manager'),
  upload.single('file'),
  importCSV
);

// Update: super_admin & hr_manager can edit anyone (within their limits, enforced in controller);
// employee can only edit own profile (also enforced in controller)
router.put('/employees/:id', employeeUpdateRules, handleValidation, updateEmployee);

router.delete('/employees/:id', authorize('super_admin'), deleteEmployee);

router.patch(
  '/employees/:id/manager',
  authorize('super_admin', 'hr_manager'),
  assignManager
);

module.exports = router;
