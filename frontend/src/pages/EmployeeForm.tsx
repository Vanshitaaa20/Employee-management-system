import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeeApi } from '../api/endpoints';
import type { Employee } from '../types';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  employeeId: '',
  name: '',
  email: '',
  phone: '',
  password: '',
  department: '',
  designation: '',
  salary: '',
  joiningDate: '',
  status: 'active',
  role: 'employee',
  reportingManager: '',
  profileImage: '',
};

export default function EmployeeForm({ overrideId }: { overrideId?: string } = {}) {
  const params = useParams();
  const id = overrideId || params.id;
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState<typeof emptyForm>(emptyForm);
  const [managers, setManagers] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOwnProfile = !isNew && user?._id === id;
  const isSelfServiceEmployee = user?.role === 'employee' && isOwnProfile;
  const canDelete = user?.role === 'super_admin' && !isNew && !isOwnProfile;

  useEffect(() => {
    // Load potential managers list for the dropdown (admins/HR only)
    if (user?.role !== 'employee') {
      employeeApi.list({ limit: 100 }).then((res) => setManagers(res.data.data));
    }
  }, [user]);

  useEffect(() => {
    if (isNew) return;
    employeeApi
      .getById(id!)
      .then((res) => {
        const emp = res.data.data;
        setForm({
          employeeId: emp.employeeId,
          name: emp.name,
          email: emp.email,
          phone: emp.phone,
          password: '',
          department: emp.department,
          designation: emp.designation,
          salary: String(emp.salary),
          joiningDate: emp.joiningDate?.slice(0, 10) || '',
          status: emp.status,
          role: emp.role,
          reportingManager:
            typeof emp.reportingManager === 'object' && emp.reportingManager
              ? emp.reportingManager._id
              : (emp.reportingManager as string) || '',
          profileImage: emp.profileImage || '',
        });
      })
      .catch(() => setError('Failed to load employee'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const handleChange = (field: keyof typeof emptyForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isNew) {
        await employeeApi.create({
          ...form,
          salary: Number(form.salary),
          reportingManager: form.reportingManager || undefined,
        } as unknown as Partial<Employee> & { password: string });
      } else if (isSelfServiceEmployee) {
        // Employees can only update limited fields on themselves
        await employeeApi.update(id!, {
          phone: form.phone,
          profileImage: form.profileImage,
        });
      } else {
        await employeeApi.update(id!, {
          ...form,
          salary: Number(form.salary),
          reportingManager: (form.reportingManager || null) as any,
        } as unknown as Partial<Employee>);
      }
      navigate('/employees');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this employee?')) return;
    await employeeApi.remove(id!);
    navigate('/employees');
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;

  const readOnly = isSelfServiceEmployee; // most fields locked for self-service employees

  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-bold mb-1">
        {isNew ? 'Add Employee' : isOwnProfile ? 'My Profile' : 'Edit Employee'}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
        {isSelfServiceEmployee
          ? 'You can update your phone number and profile image only.'
          : 'Fill in the employee details below.'}
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <Field label="Employee ID" required>
          <input
            required
            disabled={!isNew}
            value={form.employeeId}
            onChange={(e) => handleChange('employeeId', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Full Name" required>
          <input
            required
            disabled={readOnly}
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Email" required>
          <input
            type="email"
            required
            disabled={readOnly}
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Phone" required>
          <input
            required
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            className="input"
          />
        </Field>
        {isNew && (
          <Field label="Password" required>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              className="input"
            />
          </Field>
        )}
        <Field label="Department" required>
          <input
            required
            disabled={readOnly}
            value={form.department}
            onChange={(e) => handleChange('department', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Designation" required>
          <input
            required
            disabled={readOnly}
            value={form.designation}
            onChange={(e) => handleChange('designation', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Salary" required>
          <input
            type="number"
            min={0}
            required
            disabled={readOnly}
            value={form.salary}
            onChange={(e) => handleChange('salary', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Joining Date" required>
          <input
            type="date"
            required
            disabled={readOnly}
            value={form.joiningDate}
            onChange={(e) => handleChange('joiningDate', e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Status">
          <select
            disabled={readOnly}
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="input"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <Field label="Role">
          <select
            disabled={readOnly || user?.role === 'hr_manager'}
            value={form.role}
            onChange={(e) => handleChange('role', e.target.value)}
            className="input"
          >
            <option value="employee">Employee</option>
            <option value="hr_manager">HR Manager</option>
            {user?.role === 'super_admin' && <option value="super_admin">Super Admin</option>}
          </select>
        </Field>
        <Field label="Reporting Manager">
          <select
            disabled={readOnly}
            value={form.reportingManager}
            onChange={(e) => handleChange('reportingManager', e.target.value)}
            className="input"
          >
            <option value="">None</option>
            {managers
              .filter((m) => m._id !== id)
              .map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.employeeId})
                </option>
              ))}
          </select>
        </Field>
        <Field label="Profile Image URL">
          <input
            value={form.profileImage}
            onChange={(e) => handleChange('profileImage', e.target.value)}
            className="input"
          />
        </Field>

        {error && (
          <p className="sm:col-span-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="sm:col-span-2 flex justify-between items-center pt-2">
          {canDelete ? (
            <button
              type="button"
              onClick={handleDelete}
              className="text-sm text-red-600 hover:underline"
            >
              Delete Employee
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
