import api from './client';
import type { AuthUser, Employee, DashboardStats, OrgTreeNode } from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; user: AuthUser }>('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<{ user: AuthUser }>('/auth/me'),
};

export interface EmployeeQuery {
  search?: string;
  department?: string;
  role?: string;
  status?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const employeeApi = {
  list: (params: EmployeeQuery) =>
    api.get<{ data: Employee[]; pagination: any }>('/employees', { params }),
  getById: (id: string) => api.get<{ data: Employee }>(`/employees/${id}`),
  create: (payload: Partial<Employee> & { password: string }) =>
    api.post<{ data: Employee }>('/employees', payload),
  update: (id: string, payload: Partial<Employee>) =>
    api.put<{ data: Employee }>(`/employees/${id}`, payload),
  remove: (id: string) => api.delete(`/employees/${id}`),
  assignManager: (id: string, managerId: string | null) =>
    api.patch(`/employees/${id}/manager`, { managerId }),
  getReportees: (id: string) => api.get<{ data: Employee[] }>(`/employees/${id}/reportees`),
  importCSV: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/employees/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const orgApi = {
  getTree: () => api.get<{ data: OrgTreeNode[] }>('/organization/tree'),
};

export const dashboardApi = {
  getStats: () => api.get<DashboardStats>('/dashboard/stats'),
};
