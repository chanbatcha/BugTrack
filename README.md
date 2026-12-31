# BugTracker

BugTracker is a MERN-stack bug tracking and issue management application. It provides authentication, role-based access, bug CRUD operations, filtering, dashboard statistics, and assigned-task management.

## Features

- JWT authentication and persistent login
- Admin, Developer, and Tester roles
- Create, read, update, and delete bugs
- Admin-only bug deletion
- Status and priority tracking
- Search and filtering by status, priority, category, and assignee
- MongoDB-backed dashboard statistics
- Personal assigned-task list
- Bug comments and discussion
- Activity history for bug creation, status and priority changes, and assignment updates
- Responsive desktop, tablet, and mobile interface

## Technology Stack

- React, Vite, React Router, Axios, Context API
- Custom responsive CSS
- Node.js and Express.js
- MongoDB and Mongoose
- JWT and bcryptjs
- Lucide React

## Project Structure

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

Before running the application, install:

- Node.js 18 or newer
- npm
- MongoDB Community Server
- MongoDB Compass

## Installation

Clone the repository:

```bash
git clone https://github.com/chanbatcha/BugTrack.git
cd BugTrack
```

Install all dependencies from the root folder:

```bash
npm run install-all
```

Alternatively, install dependencies separately:

```bash
cd client
npm install

cd ../server
npm install
```

## MongoDB Configuration

BugTracker uses a local MongoDB database.

### Step 1: Start MongoDB

Make sure MongoDB Community Server is installed and running on your system.

The default local MongoDB connection address is:

```text
mongodb://127.0.0.1:27017
```

### Step 2: Connect using MongoDB Compass

1. Open MongoDB Compass.
2. Enter the following connection string:

```text
mongodb://127.0.0.1:27017
```

3. Click Connect.
4. Once connected, MongoDB Compass can be used to view and manage your BugTracker data.

The application uses the database named `bugtrack`. Its collections are created automatically when application data is inserted.

### Step 3: Configure Backend Environment Variables

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bugtrack
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

### Step 4: Configure Frontend Environment Variables

Copy `client/.env.example` to `client/.env` and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Make sure both `.env` files are excluded from Git using `.gitignore`.

## Optional Database Seed

To insert sample users and bug records into the database, run this command from the root folder:

```bash
npm --prefix server run seed
```

The seed script uses upsert behavior for users and only inserts sample bugs when the Bug collection is empty. It will not intentionally duplicate the sample records.

## Sample Login Credentials

All seeded users use the password `Password123!`.

| Role      | Email               |
| --------- | ------------------- |
| Admin     | admin@bugtrack.com  |
| Developer | alex@bugtrack.com   |
| Developer | sam@bugtrack.com    |
| Tester    | taylor@bugtrack.com |
| Tester    | jordan@bugtrack.com |

**Note:** Run the optional database seed command to create these demo accounts.

## Running the Application in VS Code

Make sure the local MongoDB server is running before starting BugTracker.

### Start the Backend

Open the first terminal in the root `BugTrack` folder:

```bash
npm run server
```

Backend URL: http://localhost:5000

### Start the Frontend

Open a second terminal in the root `BugTrack` folder:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

Open the frontend URL in your browser to access BugTracker.

Both frontend and backend terminals should remain running while using the application.

## API Endpoints

| Method | Endpoint                 | Purpose                                |
| ------ | ------------------------ | -------------------------------------- |
| POST   | `/api/auth/register`     | Register a user                        |
| POST   | `/api/auth/login`        | Authenticate and receive a JWT         |
| GET    | `/api/auth/me`           | Get the current user                   |
| GET    | `/api/auth/users`        | Get users for assignee lists           |
| POST   | `/api/bugs`              | Create a bug                           |
| GET    | `/api/bugs`              | List and filter bugs                   |
| GET    | `/api/bugs/stats`        | Dashboard statistics                   |
| GET    | `/api/bugs/my-tasks`     | Tasks assigned to the current user     |
| GET    | `/api/bugs/:id`          | Get bug details                        |
| GET    | `/api/bugs/:id/activity` | Get authenticated bug activity history |
| GET    | `/api/bugs/:id/comments` | Get comments for a bug (authenticated) |
| POST   | `/api/bugs/:id/comments` | Add a comment to a bug (authenticated) |
| PUT    | `/api/bugs/:id`          | Update a bug                           |
| DELETE | `/api/bugs/:id`          | Delete a bug (Admin only)              |

## Screenshots

Place application screenshots in the `screenshots/` folder:

- Dashboard: `screenshots/dashboard.png`
- Bug List: `screenshots/bugs.png`
- Bug Details: `screenshots/details.png`

## Future Enhancements

- Comments and attachments
- Email notifications
- Audit history
- Advanced reporting and analytics
- Kanban board view
- Password reset and account verification
