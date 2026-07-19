import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconAdd, IconSearch, IconExport, IconTrash, IconChevronDown } from '../icons/NavIcons';
import { employeeApi } from '../api/endpoints';
import type { Employee, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';

const DEPT_COLORS = [
  'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400',
];

function deptColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return DEPT_COLORS[Math.abs(hash) % DEPT_COLORS.length];
}

function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-[11px] font-semibold text-white flex-shrink-0">
      {initials}
    </div>
  );
}

export default function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('joiningDate');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const canManage = user?.role === 'super_admin' || user?.role === 'hr_manager';
  const canDelete = user?.role === 'super_admin';

  const fetchEmployees = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await employeeApi.list({
        search: search || undefined,
        department: department || undefined,
        role: role || undefined,
        status: status || undefined,
        sortBy,
        order,
        page,
        limit: 10,
      });
      setEmployees(res.data.data);
      setPagination(res.data.pagination);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, department, role, status, sortBy, order, page]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    try {
      await employeeApi.remove(id);
      fetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete employee');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await employeeApi.importCSV(file);
      alert(`Import complete. Created: ${(res.data as any).created}, Failed: ${(res.data as any).failed.length}`);
      fetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || 'CSV import failed');
    }
    e.target.value = '';
  };

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department))),
    [employees]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-heading font-semibold">Employee</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your employees</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <label className="pill cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
              <IconExport size={15} />
              Export / Import
              <input type="file" accept=".csv" hidden onChange={handleImport} />
            </label>
            <Link
              to="/employees/new"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-[#1C2126] text-white hover:bg-[#2a2f36]"
            >
              <IconAdd size={16} />
              Add Employee
            </Link>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200 dark:border-gray-700 text-sm">
        <button className="flex items-center gap-1.5 pb-3 border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-medium">
          Manage Employees
        </button>
        <Link to="/organization" className="pb-3 text-gray-500 dark:text-gray-400 hover:text-gray-700">
          Organize Chart
        </Link>
      </div>

      {/* Search + pill filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <IconSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full pl-10 pr-3 py-2.5 text-sm rounded-full border border-gray-200 dark:border-gray-700 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="pill">
          Sort by:
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent outline-none font-medium"
          >
            <option value="joiningDate">Newest</option>
            <option value="name">Name</option>
          </select>
        </div>
        <button
          onClick={() => setOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
          className="pill hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          {order === 'asc' ? 'Ascending' : 'Descending'}
          <IconChevronDown size={14} />
        </button>

        <select
          value={department}
          onChange={(e) => {
            setPage(1);
            setDepartment(e.target.value);
          }}
          className="pill appearance-none pr-6"
        >
          <option value="">Department</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
          className="pill appearance-none pr-6"
        >
          <option value="">Role</option>
          <option value="super_admin">Super Admin</option>
          <option value="hr_manager">HR Manager</option>
          <option value="employee">Employee</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="pill appearance-none pr-6"
        >
          <option value="">Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-x-auto shadow-sm">
        {loading ? (
          <p className="p-5 text-gray-500">Loading...</p>
        ) : error ? (
          <p className="p-5 text-red-500">{error}</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wide">
              <tr>
                <th className="px-5 py-4 font-medium">Name</th>
                <th className="px-5 py-4 font-medium">ID</th>
                <th className="px-5 py-4 font-medium">E-mail</th>
                <th className="px-5 py-4 font-medium">Department</th>
                <th className="px-5 py-4 font-medium">Designation</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr
                  key={emp._id}
                  className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50/60 dark:hover:bg-gray-700/30"
                >
                  <td className="px-5 py-3.5">
                    <Link to={`/employees/${emp._id}`} className="flex items-center gap-3">
                      <Avatar name={emp.name} />
                      <span className="font-medium">{emp.name}</span>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{emp.employeeId}</td>
                  <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{emp.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${deptColor(emp.department)}`}>
                      {emp.department}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">{emp.designation}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        emp.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/employees/${emp._id}`}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        See Details
                      </Link>
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(emp._id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600"
                        >
                          <IconTrash size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                    No employees found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-500 dark:text-gray-400">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </p>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-600 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-600 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}