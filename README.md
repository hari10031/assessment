# OpenBook - Scalable REST API with Auth & RBAC

A full-stack task management application with a **Node.js/Express** REST API backend, **React** frontend, **MongoDB** database, **JWT authentication**, and **role-based access control** (RBAC).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, Express.js (ES6+ Modules) |
| **Database** | MongoDB with Mongoose ODM |
| **Auth** | JWT (access + refresh tokens), bcryptjs |
| **Validation** | express-validator |
| **Security** | Helmet, CORS, Rate Limiting |
| **API Docs** | Swagger (OpenAPI 3.0) |
| **Frontend** | React 19, React Router 7, Axios, Vite |

---

## Project Structure

```
openbook/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Route handlers (auth, tasks)
│   │   ├── middleware/      # Auth, RBAC, validation, error handling
│   │   ├── models/         # Mongoose schemas (User, Task)
│   │   ├── routes/v1/      # Versioned API routes
│   │   ├── validators/     # Input validation rules
│   │   └── app.js          # Express app setup
│   ├── server.js           # Entry point
│   ├── .env.example        # Environment template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, TaskCard, TaskForm, ProtectedRoute
│   │   ├── pages/          # Login, Register, Dashboard
│   │   ├── services/       # Axios API client with interceptors
│   │   ├── context/        # AuthContext (React Context)
│   │   ├── App.jsx         # Root component with routing
│   │   └── main.jsx        # Entry point
│   ├── vite.config.js
│   └── package.json
├── README.md
└── .gitignore
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas) cloud)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd openbook

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/openbook
JWT_SECRET=your_secure_random_secret_here
JWT_REFRESH_SECRET=your_secure_random_refresh_secret_here
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
```

### 3. Run the Application

```bash
# Terminal 1 - Backend (port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev
```

- **Frontend**: http://localhost:5173
- **API Docs (Swagger)**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

---

## Database Schema

### Users Collection

| Field | Type | Constraints |
|-------|------|------------|
| name | String | Required, max 50 chars |
| email | String | Required, unique, validated |
| password | String | Required, min 6 chars, hashed (bcrypt 12 rounds) |
| role | String | Enum: `user`, `admin` (default: `user`) |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

### Tasks Collection

| Field | Type | Constraints |
|-------|------|------------|
| title | String | Required, max 100 chars |
| description | String | Optional, max 500 chars |
| status | String | Enum: `pending`, `in-progress`, `completed` |
| priority | String | Enum: `low`, `medium`, `high` |
| dueDate | Date | Optional |
| createdBy | ObjectId | Ref to User (indexed) |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

---

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | No | Register a new user |
| POST | `/api/v1/auth/login` | No | Login and receive tokens |
| POST | `/api/v1/auth/refresh-token` | No | Refresh access token |
| GET | `/api/v1/auth/profile` | JWT | Get current user profile |

### Tasks (all require JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/tasks` | List tasks (paginated, filterable) |
| POST | `/api/v1/tasks` | Create a new task |
| GET | `/api/v1/tasks/:id` | Get task by ID |
| PUT | `/api/v1/tasks/:id` | Update a task |
| DELETE | `/api/v1/tasks/:id` | Delete a task |

**Query Parameters** for `GET /tasks`:
- `status` - Filter by status (`pending`, `in-progress`, `completed`)
- `priority` - Filter by priority (`low`, `medium`, `high`)
- `search` - Search tasks by title
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

### Admin (JWT + admin role required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | List all users |

---

## Security Features

- **Password Hashing**: bcryptjs with 12 salt rounds
- **JWT Tokens**: Short-lived access tokens (15min) + long-lived refresh tokens (7 days)
- **Token Refresh**: Automatic token rotation with refresh queue to prevent race conditions
- **Role-Based Access**: Middleware enforces `user` vs `admin` permissions
- **Input Validation**: express-validator on all endpoints
- **HTTP Security Headers**: Helmet.js
- **CORS**: Configured for specific frontend origin
- **Rate Limiting**: 100 requests per 15 minutes per IP on API routes
- **Request Size Limiting**: 10KB JSON body limit

---

## Frontend Features

- **Login & Registration** with form validation and error display
- **Protected Dashboard** - redirects to login if not authenticated
- **Task CRUD** - Create, view, edit, delete tasks with real-time feedback
- **Filters** - Search by title, filter by status and priority
- **Pagination** - Server-side pagination support
- **Auto Token Refresh** - Transparent JWT refresh on 401 responses
- **Success/Error Messages** - Toast-style feedback for all API operations

---

## Scalability Notes

### Current Architecture
- **Modular structure**: Controllers, routes, middleware, and validators are separated for easy extension
- **API Versioning**: Routes under `/api/v1/` allow introducing v2 without breaking changes
- **Database Indexing**: Compound indexes on frequently queried fields

### Scaling Strategies
- **Horizontal Scaling**: Stateless JWT auth enables running multiple API instances behind a load balancer
- **Caching**: Add Redis for session management, API response caching, and rate limit storage
- **Database**: MongoDB replica sets for read scaling; sharding for write scaling
- **Microservices**: Auth, Tasks, and Admin can be split into independent services communicating via message queues (RabbitMQ/Kafka)
- **Containerization**: Dockerize backend + frontend with docker-compose for consistent deployment
- **CDN**: Serve the React frontend via a CDN (CloudFront, Vercel) for global reach
- **Monitoring**: Add structured logging (Winston/Pino) and APM (Datadog, New Relic) for observability

---

