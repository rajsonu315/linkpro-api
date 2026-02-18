# LinkPro API - Advanced URL Shortener REST API

A production-ready URL Shortener REST API built with **Node.js**, **Express**, and **MySQL**. Features JWT authentication, API key-based link management, click tracking, rate limiting, and a full admin panel.

## Features

- **URL Shortening** - Generate short 6-character hex codes for any URL
- **Click Tracking** - Automatic click count on every redirect
- **Dual Authentication** - JWT tokens for admin ops, API keys for link management
- **Role-Based Access Control** - User and Admin roles with protected routes
- **Admin Dashboard** - Full user/link management with statistics
- **Plan Limits** - Configurable per-user link creation limits
- **Rate Limiting** - Global rate limiter (100 requests/15 min default)
- **Input Validation** - URL protocol validation, password strength checks
- **Seed Data** - Pre-configured test users and links for quick setup
- **Postman Collection** - 30+ requests with automated test scripts

## Tech Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MySQL (mysql2/promise) |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs (12 rounds) |
| Validation | validator |
| Rate Limiting | express-rate-limit |
| Unique IDs | uuid, crypto |
| Environment | dotenv |
| Dev Tool | nodemon |

## Project Structure

```
linkpro-api/
├── app.js                  # Entry point
├── config/
│   └── db.js               # MySQL connection pool + auto table creation
├── controllers/
│   ├── authController.js    # Register, Login, API key generation
│   ├── linkController.js    # Short URL creation, redirect, user links
│   └── adminController.js   # Stats, user/link management
├── database/
│   ├── schema.sql           # Full database schema with indexes
│   └── seed.sql             # Test data (4 users, 17 links)
├── middleware/
│   ├── authMiddleware.js    # JWT Bearer token verification
│   ├── apiKeyMiddleware.js  # x-api-key header verification
│   ├── adminMiddleware.js   # Admin role check
│   └── rateLimiter.js       # Global rate limiting
├── models/
│   ├── userModel.js         # User CRUD operations
│   └── linkModel.js         # Link CRUD + stats operations
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── linkRoutes.js        # Link endpoints
│   └── adminRoutes.js       # Admin endpoints
├── postman/
│   └── LinkPro_API_Collection.json  # Postman collection
├── .env.example             # Environment template
├── .gitignore
├── package.json
└── package-lock.json
```

## Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn**

### 1. Clone & Install

```bash
cd linkpro-api
npm install
```

### 2. Database Setup

Create the MySQL database:

```sql
CREATE DATABASE linkpro_db;
```

Tables are **auto-created** on server startup. Optionally, run the schema manually:

```bash
mysql -u root -p linkpro_db < database/schema.sql
```

Load seed data (optional):

```bash
mysql -u root -p linkpro_db < database/seed.sql
```

### 3. Environment Configuration

Copy the example file and update values:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
PORT=3000
NODE_ENV=development
BASE_URL=http://localhost:3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=linkpro_db
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Run the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts at `http://localhost:3000`

## API Endpoints

### Health Check

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | None | API health check |

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/register` | None | Register new user |
| POST | `/api/login` | None | Login with email/password |
| POST | `/api/generate-key` | JWT | Generate new API key |

### Links

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/create` | API Key | Create shortened URL |
| GET | `/api/links` | API Key | Get all user's links |
| GET | `/:shortcode` | None | Redirect to original URL (301) |

### Admin Panel

All admin routes require **JWT + Admin role**.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/users` | List all users |
| GET | `/api/admin/users/:id` | Get user details + links |
| PUT | `/api/admin/users/:id/plan` | Update user's plan limit |
| PUT | `/api/admin/users/:id/role` | Change user role |
| DELETE | `/api/admin/users/:id` | Delete user (cascade) |
| GET | `/api/admin/links` | List all links |
| DELETE | `/api/admin/links/:id` | Delete a link |

> For detailed request/response examples, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## Authentication

### JWT Token (Admin Operations)
```
Authorization: Bearer <your_jwt_token>
```
Obtained via `/api/login` or `/api/register`. Used for admin routes and API key generation.

### API Key (Link Operations)
```
x-api-key: <your_api_key>
```
Auto-generated on registration. Can be regenerated via `/api/generate-key`. Used for creating/viewing links.

## Seed Data

| Email | Password | Role | Plan Limit |
|---|---|---|---|
| admin@linkpro.com | password123 | admin | 10,000 |
| test@gmail.com | password123 | user | 1,000 |
| demo@example.com | password123 | user | 500 |
| free@example.com | password123 | user | 100 |

## Database Schema

### Users Table
| Column | Type | Description |
|---|---|---|
| id | INT (PK) | Auto-increment ID |
| email | VARCHAR(255) | Unique email |
| password | VARCHAR(255) | Bcrypt hash |
| api_key | VARCHAR(255) | Unique API key |
| role | ENUM('user','admin') | User role |
| plan_limit | INT | Max links allowed |
| created_at | TIMESTAMP | Registration date |

### Links Table
| Column | Type | Description |
|---|---|---|
| id | INT (PK) | Auto-increment ID |
| user_id | INT (FK) | Owner reference |
| original_url | TEXT | Full original URL |
| short_code | VARCHAR(10) | 6-char hex code |
| clicks | INT | Click counter |
| created_at | TIMESTAMP | Creation date |

## Postman Collection

Import `postman/LinkPro_API_Collection.json` into Postman for 30+ pre-configured requests with automated tests organized into:

1. **Health Check** - API status
2. **Auth** - Register, Login, Key generation
3. **Links** - URL shortening, redirect, listing
4. **Admin Panel** - Stats, user/link management
5. **Error Cases** - 14 negative test scenarios

## Response Format

All API responses follow a consistent structure:

```json
{
  "success": true,
  "message": "Description of the result",
  "data": { }
}
```

## Rate Limiting

- **Window**: 15 minutes (configurable)
- **Max Requests**: 100 per window (configurable)
- Standard rate limit headers included in responses

## Security

- Passwords hashed with bcrypt (12 salt rounds)
- JWT-based token authentication
- API key authentication (separate mechanism)
- Global rate limiting
- Input validation on all endpoints
- Admin self-protection (cannot delete self/change own role)
- CASCADE delete (removing user deletes all their links)
- `.gitignore` excludes `node_modules/` and `.env`

## Scripts

```bash
npm start     # Production: node app.js
npm run dev   # Development: nodemon app.js
```

## License

ISC
