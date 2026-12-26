# AccessHub

**A role-based user and access management application**

AccessHub is a full-stack web application designed to manage users, authentication, roles, permissions, invitations and subscription plans through a centralized interface.

## Overview

AccessHub provides an administrative interface for managing application users and controlling access based on assigned roles and permissions. It includes an initial Super Admin setup flow and protected backend APIs.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| UI | Material UI (MUI) |
| Backend | Node.js, Express.js |
| Database | TiDB Cloud (MySQL compatible) |
| ORM | Prisma 7 |
| Authentication | Argon2 password hashing, HTTP-only session cookies |
| Email | Nodemailer, SMTP |
| API | REST APIs |

## Features

- **Initial Super Admin setup** – Set up the first administrator account.
- **Authentication** – User login, logout and protected routes.
- **Email verification** – Verify user email addresses.
- **Session management** – Maintain authenticated sessions using secure cookies.
- **User management** – View and manage application users.
- **Invitation workflow** – Invite users to join and complete their account setup.
- **Role-based access control** – Restrict protected operations based on user roles and permissions.
- **Plan management** – Manage subscription plan information.
- **Password management** – Password reset and password change workflows.

*The feature list should reflect only the functionality enabled in the version you publish.*

## Project Structure

```text
AccessHub/
│
├── client/                 # React frontend
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── routes/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── prisma7.config.js
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js (use the version supported by the project; developed with Node.js 24).
- npm.
- A TiDB Cloud database.
- SMTP credentials for email functionality.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AccessHub.git
cd AccessHub
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create the required `.env` files locally. Do not commit these files.

The backend requires configuration for:

- `DATABASE_URL` – TiDB database connection string.
- `CLIENT_URL` – Frontend origin used for CORS.
- `PORT` – Backend port.
- SMTP configuration – Email service credentials and sender information.

The frontend requires:

- `VITE_API_BASE_URL` – Backend API base URL.

Use the exact SMTP variable names expected by the backend source code. Never put database passwords, SMTP passwords or session secrets in frontend environment variables.

### 5. Generate and compile the Prisma client

From the `server` directory:

```bash
npx prisma generate
npx tsc -p tsconfig.prisma.json
```

This project uses a generated Prisma client and compiles its generated TypeScript output into JavaScript for the backend runtime.

### 6. Run the backend

From the `server` directory, use the development script configured in `server/package.json`:

```bash
npm run dev
```

The local backend is expected to run at:

```text
http://localhost:5000
```

### 7. Run the frontend

From the `client` directory:

```bash
npm run dev
```

Open the local Vite URL shown in the terminal, commonly:

```text
http://localhost:5173
```

## API Health Check

To check whether the backend is responding, open:

```text
http://localhost:5000/api/health
```

A successful response indicates that the Express server is running. It does not, by itself, verify database connectivity or authentication.

## Security Notes

- Never commit `.env` files or production credentials.
- Passwords are hashed before storage.
- Authentication uses HTTP-only session cookies.
- Protected routes require authentication and appropriate authorization.
- Use HTTPS and production-appropriate cookie settings when deploying.
- Use a separate test environment and test accounts when sharing the application for review.

## Deployment

The frontend and backend can be deployed separately.

- Frontend: Vercel or another static hosting provider.
- Backend: Render or another Node.js hosting provider.
- Database: TiDB Cloud.

Set the production environment variables in the hosting provider's dashboard. Update the frontend API URL and backend CORS origin to use the deployed domains.

Before sharing the application, test registration or invitation, email verification, login, session persistence, protected pages, user management and plan management in the deployed environment.

## Purpose

AccessHub was developed as a practical full-stack project to implement and demonstrate authentication, user administration, role-based access control, database integration and frontend/backend communication.

---

**Developer:** [Your Name]

**Repository:** [Add your GitHub repository URL]

**Live Application:** [Add your deployed application URL]
