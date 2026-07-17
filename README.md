# Employee Management System (EMS)

A full-stack Employee Management System with JWT authentication, role-based access control (RBAC), organizational hierarchy management, and a responsive dashboard.

Built for the Full Stack Developer Hiring Assignment.

## Tech Stack

- **Frontend:** React + TypeScript (Vite), Tailwind CSS, React Router, Axios, Recharts, lucide-react icons
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Auth:** JWT + bcrypt password hashing
- **Testing:** Jest + Supertest + mongodb-memory-server
- **Containerization:** Docker + docker-compose

## Features

### Authentication
- Login / Logout with JWT
- Passwords hashed with bcrypt
- Protected routes (frontend route guards + backend middleware)

### Role-Based Access Control
| Role | Permissions |
|---|---|
| **Super Admin** | Full CRUD, assign roles & managers, delete employees |
| **HR Manager** | Create/Edit/View employees, cannot delete or assign Super Admin role |
| **Employee** | View/edit own profile only (phone & profile image) |

### Dashboard
- Total / Active / Inactive employee counts
- Department count
- Bar chart of employees by department (Recharts)

### Employee Management
Full CRUD with fields: Employee ID, Name, Email, Phone, Department, Designation, Salary, Joining Date, Status, Role, Reporting Manager, Profile Image.

### Organizational Hierarchy
- Assign / change reporting manager (`PATCH /api/employees/:id/manager`)
- Circular-reporting prevention (backend validates the manager chain before saving)
- Collapsible reporting tree view (`/organization`)
- Direct reports endpoint (`GET /api/employees/:id/reportees`)

### Search, Filter & Sort
- Search by name/email
- Filter by department, role, status
- Sort by joining date or name (asc/desc)
- Pagination

### Validation
- Frontend: required fields, HTML5 input types
- Backend: `express-validator` rules for email, phone, salary, dates, enums

### Bonus Features Implemented
- ✅ Pagination
- ✅ Soft Delete (employees are flagged `isDeleted`, never physically removed)
- ✅ CSV Import (`POST /api/employees/import`, multipart file upload)
- ✅ Dashboard Charts (Recharts bar chart)
- ✅ Dark Mode (persisted via localStorage, Tailwind `dark:` classes)
- ✅ Docker (Dockerfiles for both services + `docker-compose.yml`)
- ✅ Unit Tests (Jest/Supertest, see `backend/src/tests`)
- ⬜ Live Deployment (not deployed by default — see Deployment section below for steps)

## Project Structure

```
ems/
├── backend/
│   ├── src/
│   │   ├── controllers/     # auth, employee, CSV import logic
│   │   ├── middleware/      # JWT auth, RBAC guard, validators
│   │   ├── models/          # Mongoose Employee schema
│   │   ├── routes/          # Express routers
│   │   ├── tests/           # Jest + Supertest suite
│   │   ├── seed.js          # Seeds demo users
│   │   └── server.js        # App entrypoint
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client + endpoint wrappers
│   │   ├── context/         # Auth & Theme React contexts
│   │   ├── components/      # Layout, ProtectedRoute
│   │   ├── pages/           # Login, Dashboard, Employees, EmployeeForm, Organization, Profile
│   │   └── types/           # Shared TypeScript interfaces
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── sample-employees-import.csv
└── API_DOCUMENTATION.md
```

## Getting Started (Local, without Docker)

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET as needed
npm install
npm run seed               # creates demo Super Admin / HR / Employee accounts
npm run dev                 # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env      # set VITE_API_URL if backend isn't on localhost:5000
npm install
npm run dev                 # starts on http://localhost:5173
```

### 3. Demo Credentials (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@ems.com | Admin@123 |
| HR Manager | hr@ems.com | Hr@12345 |
| Employee (Manager) | manager@ems.com | Manager@1 |
| Employee | employee@ems.com | Employee@1 |
| Employee (inactive) | sara@ems.com | Sara@1234 |

## Getting Started (Docker)

```bash
docker-compose up --build
```

- Frontend: http://localhost:8080
- Backend API: http://localhost:5000/api
- MongoDB: localhost:27017

After the containers are up, seed the database once:

```bash
docker exec -it ems_backend npm run seed
```

## Running Tests

```bash
cd backend
npm test
```

Tests use `mongodb-memory-server` to spin up an in-memory MongoDB instance, so no external DB connection is required. They cover login, RBAC-guarded routes, circular-reporting prevention, and soft delete behavior.

> Note: `mongodb-memory-server` downloads a MongoDB binary on first run. If you're behind a restrictive firewall/proxy, allow access to `fastdl.mongodb.org`, or pre-cache the binary per the [mongodb-memory-server docs](https://github.com/typegoose/mongodb-memory-server).

## CSV Import Format

Use `sample-employees-import.csv` in the repo root as a template. Required columns:

```
employeeId,name,email,phone,password,department,designation,salary,joiningDate,role,status
```

Upload via the "Import CSV" button on the Employees page (visible to Super Admin / HR Manager).

## API Documentation

See [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) for the full endpoint reference, request/response examples, and auth requirements.

## Deployment (Bonus)

To deploy for free:
- **Backend:** Render / Railway (Node service) + MongoDB Atlas (free tier)
- **Frontend:** Vercel / Netlify, pointing `VITE_API_URL` at your deployed backend

Steps:
1. Push this repo to GitHub.
2. Create a MongoDB Atlas cluster, get the connection string, set it as `MONGO_URI` in your backend host's env vars along with `JWT_SECRET`.
3. Deploy `backend/` as a Node web service.
4. Deploy `frontend/` as a static site, setting `VITE_API_URL` to your backend's public URL + `/api`.
5. Run `npm run seed` once against the deployed backend (or via a one-off script) to create demo accounts.

## Design Notes / Assumptions

- JWT is stateless; `/api/auth/logout` exists for API completeness and clears the token client-side (no server-side blacklist implemented, as it's out of scope for this assignment size).
- Soft delete reassigns direct reports of a deleted manager to that manager's own manager (keeps the hierarchy connected rather than orphaning employees).
- HR Manager cannot create, edit, or view-restricted-from Super Admin accounts, and cannot assign the Super Admin role, per the spec.
- Employees can only edit `phone` and `profileImage` on their own record; all other field edits are silently dropped server-side even if sent by the client, so the UI restriction is defense-in-depth, not the only safeguard.
