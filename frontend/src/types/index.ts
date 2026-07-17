export type Role = 'super_admin' | 'hr_manager' | 'employee';
export type Status = 'active' | 'inactive';

export interface ReportingManagerRef {
  _id: string;
  name: string;
  employeeId: string;
  designation: string;
}

export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  status: Status;
  role: Role;
  reportingManager: ReportingManagerRef | string | null;
  profileImage?: string;
  createdAt?: string;
}

export interface AuthUser extends Omit<Employee, 'reportingManager'> {
  reportingManager?: string | null;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departmentCount: number;
  byDepartment: { department: string; count: number }[];
}

export interface OrgTreeNode extends Employee {
  children: OrgTreeNode[];
}
