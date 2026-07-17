# API Documentation

Base URL (local): `http://localhost:5000/api`

All endpoints except `/auth/login` require an `Authorization: Bearer <token>` header.

---

## Auth

### POST /auth/login
Authenticate and receive a JWT.

**Body**
```json
{ "email": "admin@ems.com", "password": "Admin@123" }
```

**200 Response**
```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "_id": "665f1...",
    "employeeId": "EMP001",
    "name": "Alice Admin",
    "email": "admin@ems.com",
    "role": "super_admin",
    "status": "active",
    "...": "..."
  }
}
```

**Errors:** `400` validation error, `401` invalid credentials, `403` inactive account.

### POST /auth/logout
Requires auth. Client should discard the token; JWT is stateless so this is mostly for API symmetry.

**200 Response**
```json
{ "message": "Logged out successfully" }
```

### GET /auth/me
Returns the currently authenticated user.

---

## Employees

### GET /employees
List employees with search, filter, sort, and pagination.

**Query params** (all optional)
| Param | Type | Description |
|---|---|---|
| search | string | matches name or email (case-insensitive) |
| department | string | exact department match |
| role | `super_admin` \| `hr_manager` \| `employee` | |
| status | `active` \| `inactive` | |
| sortBy | `joiningDate` \| `name` \| `salary` \| `createdAt` | default `joiningDate` |
| order | `asc` \| `desc` | default `desc` |
| page | number | default `1` |
| limit | number | default `10` |

**200 Response**
```json
{
  "data": [ { "_id": "...", "employeeId": "EMP004", "name": "Eddie Employee", "...": "..." } ],
  "pagination": { "total": 5, "page": 1, "limit": 10, "totalPages": 1 }
}
```

### GET /employees/:id
Returns a single employee (populates `reportingManager` with name/employeeId/designation).

### POST /employees
**Roles:** `super_admin`, `hr_manager`

**Body**
```json
{
  "employeeId": "EMP010",
  "name": "New Hire",
  "email": "new.hire@ems.com",
  "phone": "9123456789",
  "password": "Password123",
  "department": "Engineering",
  "designation": "Software Engineer",
  "salary": 70000,
  "joiningDate": "2024-01-15",
  "role": "employee",
  "status": "active",
  "reportingManager": "665f1..."
}
```
HR Manager requests with `"role": "super_admin"` are rejected with `403`.

### PUT /employees/:id
- `super_admin` / `hr_manager`: can update any field on any employee (HR cannot touch Super Admin accounts, and cannot set role to `super_admin` — returns `403`).
- `employee`: can only update their **own** record, and only `phone` / `profileImage` — any other fields in the body are silently ignored. Attempting to edit someone else's record returns `403`.
- If `reportingManager` is changed and it would create a cycle, returns `400`.

### DELETE /employees/:id
**Roles:** `super_admin` only. Performs a **soft delete** (`isDeleted: true`, `deletedAt` set) — the record is never physically removed. Direct reports of the deleted employee are reassigned to that employee's own manager.

### PATCH /employees/:id/manager
**Roles:** `super_admin`, `hr_manager`

**Body**
```json
{ "managerId": "665f1..." }
```
Pass `managerId: null` to clear the reporting manager. Rejects with `400` if the assignment would create a circular reporting chain.

### GET /employees/:id/reportees
Returns all employees whose `reportingManager` is `:id`.

### POST /employees/import
**Roles:** `super_admin`, `hr_manager`
Multipart form upload, field name `file`, CSV with header row:
```
employeeId,name,email,phone,password,department,designation,salary,joiningDate,role,status
```
**200 Response**
```json
{ "message": "Import completed", "created": 3, "failed": [{ "row": 4, "reason": "Employee ID or Email already exists" }] }
```

---

## Organization

### GET /organization/tree
Returns the full reporting hierarchy as a nested tree, rooted at employees with no manager.

```json
{
  "data": [
    {
      "_id": "...",
      "name": "Alice Admin",
      "employeeId": "EMP001",
      "children": [
        { "_id": "...", "name": "Henry HR", "children": [] }
      ]
    }
  ]
}
```

---

## Dashboard

### GET /dashboard/stats

```json
{
  "totalEmployees": 5,
  "activeEmployees": 4,
  "inactiveEmployees": 1,
  "departmentCount": 4,
  "byDepartment": [
    { "department": "Engineering", "count": 2 },
    { "department": "Human Resources", "count": 1 }
  ]
}
```

---

## Error Format

All errors follow:
```json
{ "message": "Human readable message", "errors": [ /* express-validator field errors, if applicable */ ] }
```

| Status | Meaning |
|---|---|
| 400 | Validation error / bad request |
| 401 | Missing/invalid/expired token, or bad login credentials |
| 403 | Authenticated but not authorized for this action |
| 404 | Resource not found |
| 409 | Duplicate key (e.g. employeeId or email already exists) |
| 500 | Unexpected server error |
