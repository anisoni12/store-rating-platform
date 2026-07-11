# Store Rating Platform

A full-stack, role-based web application that lets users discover stores and submit ratings (1–5), while store owners and administrators get dedicated dashboards to manage the platform.

Built as a solution to the **FullStack Intern Coding Challenge**.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [User Roles & Features](#user-roles--features)
- [Folder Structure](#folder-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Form Validation Rules](#form-validation-rules)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Key Files to Start With](#key-files-to-start-with)

---

## Overview

This application supports **three user roles** behind a single login system:

- **System Administrator** — manages users and stores, and monitors platform-wide statistics.
- **Normal User** — signs up, browses stores, and submits or updates ratings.
- **Store Owner** — views the average rating and list of raters for their own store.

Each role sees a different dashboard and set of permissions after logging in, enforced via JWT-based authentication and role-based route guards on both the frontend and backend.

## Tech Stack

| Layer          | Technology                          |
|----------------|--------------------------------------|
| Frontend       | React (Vite) + Tailwind CSS          |
| Backend        | Express.js                           |
| ORM            | Prisma                               |
| Database       | PostgreSQL                           |
| Authentication | JWT (JSON Web Tokens)                |
| Validation     | Zod                                  |
| HTTP Client    | Axios                                |

## Architecture

```mermaid
flowchart LR
    A[React Frontend] --> B[Express API]
    B --> C[Prisma ORM]
    C --> D[PostgreSQL Database]
    B --> E[JWT Auth Middleware]
    A --> F[LocalStorage Auth State]
```

**Request flow:**

1. A user signs up or logs in from the React app.
2. The frontend sends credentials to the Express API.
3. The backend validates input (Zod), checks the database (Prisma), and returns a signed JWT.
4. The frontend stores the JWT and user profile locally and attaches the token to future requests.
5. Protected routes verify the JWT and the user's role before allowing access.
6. Prisma performs the underlying reads/writes against PostgreSQL for users, stores, and ratings.

## User Roles & Features

### 🛡️ System Administrator
- Dashboard with total users, total stores, and total ratings submitted.
- Add new users (Admin or Normal User) and new stores.
- View and filter the users list and the stores list by Name, Email, Address, and Role.
- View full details of any user (Store Owners additionally show their store's rating).
- Sortable tables across all listings.

### 👤 Normal User
- Sign up and log in.
- Update password after logging in.
- Browse all registered stores; search by Name and Address.
- View each store's overall rating alongside their own submitted rating.
- Submit a new rating (1–5) or modify an existing one.

### 🏬 Store Owner
- Log in and update password.
- Dashboard showing the average rating of their store.
- View the list of users who have rated their store.

## Folder Structure

```text
store-rating-platform/
├── backend/
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── server.js
│       ├── controllers/
│       │   ├── adminController.js
│       │   ├── authController.js
│       │   ├── storeOwnerController.js
│       │   └── userController.js
│       ├── middleware/
│       │   ├── auth.js
│       │   └── validate.js
│       ├── routes/
│       │   ├── adminRoutes.js
│       │   ├── authRoutes.js
│       │   ├── storeOwnerRoutes.js
│       │   └── userRoutes.js
│       └── utils/
│           ├── prisma.js
│           └── validation.js
└── frontend/
    ├── package.json
    ├── index.html
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── assets/
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── SortableHeader.jsx
        │   └── StarRating.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AdminDashboard.jsx
            ├── Login.jsx
            ├── Signup.jsx
            ├── StoreOwnerDashboard.jsx
            ├── UpdatePassword.jsx
            └── UserStores.jsx
```

## Database Schema

### User
| Field       | Notes                                |
|-------------|----------------------------------------|
| id          | Primary key                          |
| name        | 20–60 characters                     |
| email       | Unique, validated                    |
| password    | Hashed before storage                |
| address     | Max 400 characters                   |
| role        | `ADMIN` \| `USER` \| `STORE_OWNER`   |
| createdAt   | Timestamp                            |

### Store
| Field       | Notes                                |
|-------------|----------------------------------------|
| id          | Primary key                          |
| name        | Store name                           |
| email       | Store contact email                  |
| address     | Store address                        |
| ownerId     | Optional FK → User (Store Owner)     |
| createdAt   | Timestamp                            |

### Rating
| Field       | Notes                                          |
|-------------|-------------------------------------------------|
| id          | Primary key                                    |
| value       | Integer, 1–5                                   |
| userId      | FK → User                                      |
| storeId     | FK → Store                                     |
| createdAt   | Timestamp                                      |
| updatedAt   | Timestamp                                      |

**Constraint:** a unique composite key on `(userId, storeId)` ensures each user can rate a given store only once — resubmitting updates the existing rating instead of creating a new one.

## API Endpoints

### Authentication
| Method | Endpoint              | Description                  |
|--------|------------------------|-------------------------------|
| POST   | `/api/auth/signup`     | Register a new normal user    |
| POST   | `/api/auth/login`      | Log in and receive a JWT      |
| PUT    | `/api/auth/password`   | Update the logged-in user's password |

### Admin
| Method | Endpoint                  | Description                          |
|--------|----------------------------|----------------------------------------|
| GET    | `/api/admin/dashboard`     | Platform-wide stats (users, stores, ratings) |
| POST   | `/api/admin/users`         | Create a new user (any role)         |
| GET    | `/api/admin/users`         | List/filter users                    |
| GET    | `/api/admin/users/:id`     | Get a single user's details          |
| POST   | `/api/admin/stores`        | Create a new store                   |
| GET    | `/api/admin/stores`        | List/filter stores                   |

### Normal User
| Method | Endpoint              | Description                     |
|--------|------------------------|-----------------------------------|
| GET    | `/api/user/stores`     | Browse/search stores              |
| POST   | `/api/user/ratings`    | Submit or update a store rating   |

### Store Owner
| Method | Endpoint                     | Description                              |
|--------|--------------------------------|---------------------------------------------|
| GET    | `/api/store-owner/dashboard`  | Average rating + list of raters for own store |

### Health Check
| Method | Endpoint       | Description         |
|--------|-----------------|-----------------------|
| GET    | `/api/health`  | Server health check   |

## Form Validation Rules

| Field     | Rule                                                              |
|-----------|--------------------------------------------------------------------|
| Name      | 20–60 characters                                                  |
| Address   | Max 400 characters                                                |
| Password  | 8–16 characters, at least 1 uppercase letter and 1 special character |
| Email     | Standard email format                                             |
| Rating    | Integer between 1 and 5                                           |

All validation is enforced server-side via **Zod** schemas in `backend/src/utils/validation.js`, applied through the `validate.js` middleware.

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL running locally or accessible via connection string

### Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend expects the backend to be running and reachable (configure the base URL in `frontend/src/api.js` if needed).

## Environment Variables

Create a `.env` file inside `backend/` with:

```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<database>"
JWT_SECRET="your-secret-key"
PORT=5000
```

## Key Files to Start With

If you want to understand the codebase quickly, read in this order:

1. [`backend/src/server.js`](backend/src/server.js) — app entry point and route mounting
2. [`backend/src/routes/authRoutes.js`](backend/src/routes/authRoutes.js) — authentication endpoints
3. [`backend/src/controllers/authController.js`](backend/src/controllers/authController.js) — signup/login logic
4. [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma) — database models
5. [`frontend/src/App.jsx`](frontend/src/App.jsx) — routing and role-based access
6. [`frontend/src/context/AuthContext.jsx`](frontend/src/context/AuthContext.jsx) — client-side auth state

---

## Summary

This project combines role-based access control, JWT authentication, Prisma-modeled relational data, and a React frontend with sortable/filterable tables into a compact full-stack application — demonstrating clean separation between presentation, API, and data layers.
