# BugTrack

BugTrack is a complete MERN-stack bug tracking and issue management application. It provides authentication, role-based access, bug CRUD operations, filtering, dashboard statistics, and assigned-task management.

## Features

- JWT authentication and persistent login
- Admin, Developer, and Tester roles
- Create, read, update, and delete bugs
- Admin-only bug deletion
- Status and priority tracking
- Search and filtering by status, priority, category, and assignee
- MongoDB-backed dashboard statistics
- Personal assigned-task list
- Responsive desktop, tablet, and mobile interface

## Technology stack

- React, Vite, React Router, Axios, Context API
- Tailwind-compatible CSS design implementation (custom responsive CSS)
- Node.js and Express
- MongoDB and Mongoose
- JWT and bcryptjs
- Lucide React

## Project structure

```text
BugTrack/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── server.js
│   └── .env.example
├── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- Local MongoDB, or a MongoDB Atlas account and connection string

## Installation

Open a terminal in the root `BugTrack` folder:

```bash
npm run install-all
```

Alternatively, install the folders separately:

```bash
cd client
npm install
cd ../server
npm install
```

## MongoDB configuration

For a local installation, MongoDB normally uses:

```text
mongodb://127.0.0.1:27017/bugtrack
```

Copy `server/.env.example` to `server/.env` and configure:

```text
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bugtrack
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

For Atlas, replace `MONGO_URI` with the connection string supplied by Atlas. The backend prints a clear success or configuration error when MongoDB is unavailable.

Copy `client/.env.example` to `client/.env`:

```text
VITE_API_URL=http://localhost:5000/api
```

## Optional database seed

From the root folder:

```bash
npm --prefix server run seed
```

The seed script uses upsert behavior for users and only inserts sample bugs when the Bug collection is empty. It will not intentionally duplicate the sample records.

## Sample login credentials

All seeded users use the password `Password123!`.

| Role | Email |
|---|---|
| Admin | admin@bugtrack.com |
| Developer | alex@bugtrack.com |
| Developer | sam@bugtrack.com |
| Tester | taylor@bugtrack.com |
| Tester | jordan@bugtrack.com |

## Running in VS Code

Start the frontend in terminal 1 from the root `BugTrack` folder:

```bash
npm run dev
```

Frontend: http://localhost:5173

Start the backend in terminal 2 from the root `BugTrack` folder:

```bash
npm run server
```

Backend: http://localhost:5000

MongoDB must be running and `server/.env` must contain a valid `MONGO_URI` before the backend starts.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Get the current user |
| GET | `/api/auth/users` | Get users for assignee lists |
| POST | `/api/bugs` | Create a bug |
| GET | `/api/bugs` | List and filter bugs |
| GET | `/api/bugs/stats` | Dashboard statistics |
| GET | `/api/bugs/my-tasks` | Tasks assigned to the current user |
| GET | `/api/bugs/:id` | Get bug details |
| PUT | `/api/bugs/:id` | Update a bug |
| DELETE | `/api/bugs/:id` | Delete a bug (Admin only) |

## Screenshots

Place application screenshots in `screenshots/` and add them here:

- Dashboard screenshot: `screenshots/dashboard.png`
- Bug list screenshot: `screenshots/bugs.png`
- Bug details screenshot: `screenshots/details.png`

## Future enhancements

- Comments and attachments
- Email notifications
- Audit history
- Advanced reporting and analytics
- Kanban board view
- Password reset and account verification
