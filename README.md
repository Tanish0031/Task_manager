# TaskFlow – Team Task Manager

A full-stack team task management application with role-based access control, project management, and real-time task tracking.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (JSON Web Tokens) |
| Deployment | Railway (backend + DB), Vercel (frontend) |

---

## Project Structure

```
task-manager/
├── backend/
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Signup, Login, GetMe
│   │   ├── userController.js    # CRUD users (admin)
│   │   ├── projectController.js # CRUD projects + members
│   │   └── taskController.js    # CRUD tasks + dashboard stats
│   ├── middleware/
│   │   └── authMiddleware.js    # JWT protect, adminOnly, adminOrSelf
│   ├── models/
│   │   ├── User.js              # User schema (name, email, password, role)
│   │   ├── Project.js           # Project schema (owner, members, color)
│   │   └── Task.js              # Task schema (status, priority, dueDate, isOverdue virtual)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── index.js         # Axios client + API functions
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   └── index.jsx    # Spinner, Alert, Modal, Badges, EmptyState
│   │   │   └── layout/
│   │   │       └── Layout.jsx   # Sidebar + navigation shell
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state + login/signup/logout
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── DashboardPage.jsx   # Stats + recent tasks
│   │   │   ├── ProjectsPage.jsx    # Projects grid + CRUD
│   │   │   ├── ProjectDetailPage.jsx # Kanban board + task CRUD
│   │   │   └── UsersPage.jsx       # Admin user management
│   │   ├── App.jsx              # Routing + protected routes
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## Features

### Authentication
- Signup with name, email, password (min 6 chars)
- Login with JWT token (7-day expiry)
- First registered user automatically becomes Admin

### Role-Based Access
| Feature | Admin | Member |
|---------|-------|--------|
| Create/edit/delete projects | ✅ | ❌ |
| Add/remove members from projects | ✅ | ❌ |
| Manage all users | ✅ | ❌ |
| View all projects | ✅ | Own projects only |
| Create/edit/delete tasks | ✅ | Project members only |
| View dashboard | ✅ | ✅ |

### Task System
- Status: **Todo → In Progress → Done**
- Priority: Low / Medium / High
- Due date with **overdue detection** (virtual field)
- Assignee selection from project members
- Filter by status, assignee, overdue flag

### Dashboard
- Task stats (Total, Todo, In Progress, Done, Overdue)
- Project count
- Recent activity feed

---

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Backend Setup

```bash
cd backend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your values

npm run dev   # Starts on http://localhost:5000
```

**Backend `.env`:**
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/taskmanager
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your values

npm run dev   # Starts on http://localhost:5173
```

**Frontend `.env`:**
```env
VITE_API_URL=http://localhost:5000/api
```

---

## API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Protected | Get current user |

### Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/:id` | Protected | Get user by ID |
| PUT | `/api/users/:id` | Admin or Self | Update user |
| DELETE | `/api/users/:id` | Admin | Delete user |

### Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects` | Protected | List accessible projects |
| POST | `/api/projects` | Admin | Create project |
| GET | `/api/projects/:id` | Member+ | Get project details |
| PUT | `/api/projects/:id` | Admin | Update project |
| DELETE | `/api/projects/:id` | Admin | Delete project + tasks |
| POST | `/api/projects/:id/members` | Admin | Add member |
| DELETE | `/api/projects/:id/members/:userId` | Admin | Remove member |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/tasks` | Protected | List tasks (filterable) |
| POST | `/api/tasks` | Member+ | Create task |
| GET | `/api/tasks/:id` | Member+ | Get task |
| PUT | `/api/tasks/:id` | Member+ | Update task |
| DELETE | `/api/tasks/:id` | Member+ | Delete task |
| GET | `/api/tasks/dashboard` | Protected | Dashboard stats |

**Task query params:** `?projectId=&assignedTo=&status=todo|in_progress|done&priority=low|medium|high&overdue=true`

---

## Deployment

### Backend on Railway

1. Create a new project on [railway.app](https://railway.app)
2. Add **MongoDB** plugin (or use MongoDB Atlas)
3. Connect your GitHub repo, select the `backend/` folder as root
4. Set environment variables in Railway dashboard:
   ```
   PORT=5000
   MONGODB_URI=<your-mongo-uri>
   JWT_SECRET=<strong-secret>
   JWT_EXPIRE=7d
   NODE_ENV=production
   CLIENT_URL=https://your-app.vercel.app
   ```
5. Railway auto-detects Node.js and runs `npm start`
6. Note your Railway URL (e.g. `https://taskflow-api.railway.app`)

### Frontend on Vercel

1. Push your code to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Set **Root Directory** to `frontend`
4. Set environment variable:
   ```
   VITE_API_URL=https://taskflow-api.railway.app/api
   ```
5. Click Deploy

### Post-Deployment
- First signup creates the admin account automatically
- Use admin account to create projects and invite team members

---

## Data Models

### User
```js
{ name, email, password (hashed), role: 'admin'|'member', createdAt }
```

### Project
```js
{ name, description, color, owner: User, members: [User], status: 'active'|'archived' }
```

### Task
```js
{
  title, description,
  status: 'todo'|'in_progress'|'done',
  priority: 'low'|'medium'|'high',
  project: Project,
  assignedTo: User,
  createdBy: User,
  dueDate,
  isOverdue  // virtual: computed from dueDate + status
}
```

---

## License
MIT
