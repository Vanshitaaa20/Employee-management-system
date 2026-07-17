const { parse } = require('csv-parse/sync');
const Employee = require('../models/Employee');

// POST /api/employees/import - bulk import employees from CSV
// Expected CSV columns: employeeId,name,email,phone,password,department,designation,salary,joiningDate,role,status
exports.importCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No CSV file uploaded' });
    }

    const records = parse(req.file.buffer.toString('utf-8'), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const results = { created: 0, failed: [] };

    for (const [index, row] of records.entries()) {
      try {
        await Employee.create({
          employeeId: row.employeeId,
          name: row.name,
          email: row.email?.toLowerCase(),
          phone: row.phone,
          password: row.password || 'ChangeMe123',
          department: row.department,
          designation: row.designation,
          salary: Number(row.salary),
          joiningDate: new Date(row.joiningDate),
          role: row.role || 'employee',
          status: row.status || 'active',
        });
        results.created += 1;
      } catch (err) {
        results.failed.push({ row: index + 2, reason: err.message }); // +2 accounts for header + 0-index
      }
    }

    res.json({ message: 'Import completed', ...results });
  } catch (err) {
    res.status(500).json({ message: 'Error processing CSV import', error: err.message });
  }
};
