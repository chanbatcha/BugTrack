# BugTracker

BugTracker is a MERN-stack bug tracking and issue management application. It helps teams manage bugs, assign tasks, track progress, collaborate through comments, and monitor activity history.

## Screenshots

### 1. Login

![BugTracker Login](screenshots/Login.png)

### 2. User Registration

![BugTracker Registration](screenshots/register.png)

### 3. Dashboard

![BugTracker Dashboard](screenshots/dashboard.png)

### 4. Bug Management

![Bug Management](screenshots/bugManagement.png)

### 5. Activity History

![BugTracker Activity History](screenshots/accountHistory.png)

## Features

- JWT authentication and persistent login
- Role-based access with Admin, Developer, and Tester roles
- Create, view, update, and delete bugs
- Admin-only bug deletion
- Bug assignment and reassignment
- Status tracking: Open, In Progress, Resolved, and Closed
- Priority tracking: Low, Medium, High, and Critical
- Search and filtering by status, priority, category, and assignee
- Dashboard statistics
- Personal assigned-task list
- Bug comments and discussion
- Activity history for bug creation and updates to title, description, category, status, priority, and assignment
- Authenticated activity history with user information and timestamps
- Responsive desktop, tablet, and mobile interface

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Context API
- Custom CSS
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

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
│   ├── test/
│   ├── server.js
│   └── .env.example
├── screenshots/
│   ├── Login.png
│   ├── register.png
│   ├── dashboard.png
│   ├── bugManagement.png
│   └── accountHistory.png
├── package.json
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js 18 or newer
- npm
- MongoDB Community Server
- MongoDB Compass (optional, for database management)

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

Make sure MongoDB Community Server is installed and running.

Default MongoDB connection:

```text
mongodb://127.0.0.1:27017
```

### Step 2: Connect using MongoDB Compass

1. Open MongoDB Compass.
2. Enter the connection string:

```text
mongodb://127.0.0.1:27017
```

3. Click Connect.

The application uses a database named `bugtrack`. Collections are created automatically when application data is inserted.

**Note:** MongoDB must be running locally for the application to connect to the database. The current configuration uses a local MongoDB instance rather than a cloud-hosted database.

### Step 3: Configure Backend Environment Variables

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bugtrack
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Use a strong, private JWT secret.

### Step 4: Configure Frontend Environment Variables

Copy `client/.env.example` to `client/.env` and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Make sure `.env` files are excluded from Git using `.gitignore`. Never commit actual secrets or credentials.

## Optional Database Seed

To insert sample users and bug records, run this command from the root folder:

```bash
npm --prefix server run seed
```

The seed script uses upsert behavior for users and inserts sample bugs only when the Bug collection is empty.

### Sample Login Credentials

All seeded users use the password:

```text
Password123!
```

| Role      | Email               |
| --------- | ------------------- |
| Admin     | admin@bugtrack.com  |
| Developer | alex@bugtrack.com   |
| Developer | sam@bugtrack.com    |
| Tester    | taylor@bugtrack.com |
| Tester    | jordan@bugtrack.com |

**Note:** Run the optional database seed command to create these demo accounts.

## Running the Application

Make sure MongoDB Community Server is running before starting BugTracker.

### Start the Backend

Open the first terminal in the root `BugTrack` folder:

```bash
npm run server
```

Backend URL:

```text
http://localhost:5000
```

### Start the Frontend

Open a second terminal in the root `BugTrack` folder:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

Both frontend and backend terminals should remain running while using the application.

## API Endpoints

Authentication endpoints such as registration and login are publicly accessible. Bug management endpoints require authentication.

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
| GET    | `/api/bugs/:id/comments` | Get comments for a bug                 |
| POST   | `/api/bugs/:id/comments` | Add a comment to a bug                 |
| PUT    | `/api/bugs/:id`          | Update a bug                           |
| DELETE | `/api/bugs/:id`          | Delete a bug (Admin only)              |

## Testing

Run the Activity History backend tests using Node.js:

```bash
node --test server/test/activityHistory.test.js
```

The tests cover activity recording, field changes, assignment changes, retrieval, and authentication protection.

## AI Development Experience – Code0

Code0 VS Code Extension was used during the development of BugTracker to assist with understanding the codebase, implementing features, debugging, and testing.

### Development Activities Using Code0

**1. Project Structure and Feature Development**

- Used Code0 to inspect the existing project structure and plan the implementation of BugTracker features.
- Independently reviewed the generated and modified React components and Express routes.
- Outcome: Established a structured frontend and backend implementation.

**2. Bug Comments and Discussion**

- Used Code0 to implement the comment model, controller, API routes, and discussion interface.
- Independently tested comment submission and persistence.
- Outcome: Authenticated users can add and view comments on bugs.

**3. Input Validation and Error Handling**

- Used Code0 to identify and fix validation issues involving empty and whitespace-only bug titles and descriptions.
- Independently tested invalid and valid inputs.
- Outcome: Improved frontend and backend validation.

**4. Activity History Implementation**

- Used Code0 to implement activity tracking for bug creation, updates, status, priority, and assignment changes.
- Independently reviewed the activity records and tested the history functionality.
- Outcome: Bug changes are recorded with the authenticated user's information and timestamps.

**5. Testing and Debugging**

- Used Code0 to identify issues, update backend tests, and verify the implementation.
- Independently ran the Activity History test suite, which reported 7 passing tests, and performed backend syntax checks.
- Outcome: Improved reliability and verified the activity tracking logic.

Code0 assisted with development, but the implementation was reviewed and tested as part of the development process.

## Future Enhancements

- File attachments for bug reports
- Email notifications
- Advanced reporting and analytics
- Kanban board view
- Password reset and account verification

## Repository

GitHub: https://github.com/chanbatcha/BugTrack

---

**Developed by Chan Batcha**
