# LinkPro API - Detailed API Documentation

Base URL: `http://localhost:3000`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Health Check](#1-health-check)
3. [Auth Endpoints](#2-auth-endpoints)
4. [Link Endpoints](#3-link-endpoints)
5. [Admin Endpoints](#4-admin-endpoints)
6. [Error Handling](#error-handling)
7. [Rate Limiting](#rate-limiting)

---

## Authentication

LinkPro uses **two authentication mechanisms**:

### 1. JWT Bearer Token
Used for: Admin routes, API key generation

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

- Obtained from `/api/register` or `/api/login`
- Expires in 7 days (configurable via `JWT_EXPIRES_IN`)
- Contains user ID in payload

### 2. API Key
Used for: Link creation, link listing

```
x-api-key: lp_a1b2c3d4e5f6789...
```

- Auto-generated on user registration (prefix: `lp_`)
- Can be regenerated via `/api/generate-key`
- Does not expire (valid until regenerated)

---

## 1. Health Check

### `GET /`

Check if the API is running.

**Auth Required**: No

**Response** `200 OK`
```json
{
  "success": true,
  "message": "LinkPro API is running",
  "version": "1.0.0"
}
```

---

## 2. Auth Endpoints

### `POST /api/register`

Register a new user account.

**Auth Required**: No

**Request Body**
```json
{
  "email": "john@example.com",
  "password": "securepass123"
}
```

| Field | Type | Required | Validation |
|---|---|---|---|
| email | string | Yes | Must be valid email, unique |
| password | string | Yes | Minimum 6 characters |

**Response** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 5,
      "email": "john@example.com",
      "role": "user",
      "plan_limit": 1000,
      "api_key": "lp_3f8a2b1c9d7e6f5a4b3c2d1e..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 400 | Missing email or password |
| 400 | Invalid email format |
| 400 | Password less than 6 characters |
| 409 | Email already registered |

---

### `POST /api/login`

Login with existing credentials.

**Auth Required**: No

**Request Body**
```json
{
  "email": "john@example.com",
  "password": "securepass123"
}
```

**Response** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 5,
      "email": "john@example.com",
      "role": "user",
      "plan_limit": 1000,
      "api_key": "lp_3f8a2b1c9d7e6f5a4b3c2d1e..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 400 | Missing email or password |
| 401 | User not found |
| 401 | Incorrect password |

---

### `POST /api/generate-key`

Generate a new API key (invalidates the previous one).

**Auth Required**: JWT Bearer Token

**Headers**
```
Authorization: Bearer <your_jwt_token>
```

**Request Body**: None

**Response** `200 OK`
```json
{
  "success": true,
  "message": "New API key generated successfully",
  "data": {
    "api_key": "lp_9a8b7c6d5e4f3a2b1c0d9e8f..."
  }
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 401 | Missing or invalid token |
| 401 | Token expired |

---

## 3. Link Endpoints

### `POST /api/create`

Create a shortened URL.

**Auth Required**: API Key (`x-api-key` header)

**Headers**
```
x-api-key: <your_api_key>
```

**Request Body**
```json
{
  "originalUrl": "https://www.example.com/very/long/url/path"
}
```

| Field | Type | Required | Validation |
|---|---|---|---|
| originalUrl | string | Yes | Must include protocol (http/https) |

**Response** `201 Created`
```json
{
  "success": true,
  "message": "Short URL created successfully",
  "data": {
    "id": 18,
    "original_url": "https://www.example.com/very/long/url/path",
    "short_code": "a3f2b1",
    "short_url": "http://localhost:3000/a3f2b1",
    "clicks": 0,
    "created_at": "2026-02-18T10:30:00.000Z"
  }
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 400 | Missing URL |
| 400 | Invalid URL (must include protocol) |
| 401 | Missing API key |
| 403 | Invalid API key |
| 403 | Plan limit reached |

---

### `GET /api/links`

Get all links created by the authenticated user.

**Auth Required**: API Key (`x-api-key` header)

**Headers**
```
x-api-key: <your_api_key>
```

**Response** `200 OK`
```json
{
  "success": true,
  "message": "Links fetched successfully",
  "data": {
    "links": [
      {
        "id": 1,
        "original_url": "https://www.google.com",
        "short_code": "ggl123",
        "short_url": "http://localhost:3000/ggl123",
        "clicks": 245,
        "created_at": "2026-01-15T08:30:00.000Z"
      },
      {
        "id": 2,
        "original_url": "https://github.com",
        "short_code": "git456",
        "short_url": "http://localhost:3000/git456",
        "clicks": 189,
        "created_at": "2026-01-20T14:15:00.000Z"
      }
    ],
    "total": 2
  }
}
```

---

### `GET /:shortcode`

Redirect to the original URL. This is a **public** endpoint.

**Auth Required**: No

**Example**: `GET http://localhost:3000/ggl123`

**Response**: `301 Redirect` to the original URL

The click count is automatically incremented on each redirect.

**Error Response**

| Status | Condition |
|---|---|
| 404 | Short code not found |

---

## 4. Admin Endpoints

> All admin endpoints require **JWT Bearer Token** + **Admin Role**.

**Headers for all admin requests**:
```
Authorization: Bearer <admin_jwt_token>
```

---

### `GET /api/admin/stats`

Get dashboard statistics.

**Response** `200 OK`
```json
{
  "success": true,
  "message": "Stats fetched successfully",
  "data": {
    "totalUsers": 4,
    "totalLinks": 17,
    "totalClicks": 2847,
    "newUsersToday": 1,
    "newLinksToday": 3
  }
}
```

---

### `GET /api/admin/users`

List all users with their link counts.

**Response** `200 OK`
```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": {
    "users": [
      {
        "id": 1,
        "email": "admin@linkpro.com",
        "role": "admin",
        "plan_limit": 10000,
        "created_at": "2026-01-01T00:00:00.000Z",
        "link_count": 5
      },
      {
        "id": 2,
        "email": "test@gmail.com",
        "role": "user",
        "plan_limit": 1000,
        "created_at": "2026-01-05T00:00:00.000Z",
        "link_count": 5
      }
    ],
    "total": 4
  }
}
```

---

### `GET /api/admin/users/:id`

Get a single user's details including all their links.

**Parameters**

| Param | Type | Description |
|---|---|---|
| id | integer | User ID |

**Response** `200 OK`
```json
{
  "success": true,
  "message": "User details fetched successfully",
  "data": {
    "user": {
      "id": 2,
      "email": "test@gmail.com",
      "role": "user",
      "plan_limit": 1000,
      "created_at": "2026-01-05T00:00:00.000Z"
    },
    "links": [
      {
        "id": 6,
        "original_url": "https://www.youtube.com",
        "short_code": "yt789",
        "clicks": 312,
        "created_at": "2026-01-20T10:00:00.000Z"
      }
    ]
  }
}
```

**Error Response**

| Status | Condition |
|---|---|
| 404 | User not found |

---

### `PUT /api/admin/users/:id/plan`

Update a user's plan limit.

**Parameters**

| Param | Type | Description |
|---|---|---|
| id | integer | User ID |

**Request Body**
```json
{
  "plan_limit": 5000
}
```

**Response** `200 OK`
```json
{
  "success": true,
  "message": "Plan limit updated successfully",
  "data": {
    "user_id": 2,
    "new_plan_limit": 5000
  }
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 400 | Missing or invalid plan_limit |
| 404 | User not found |

---

### `PUT /api/admin/users/:id/role`

Change a user's role (promote/demote).

**Parameters**

| Param | Type | Description |
|---|---|---|
| id | integer | User ID |

**Request Body**
```json
{
  "role": "admin"
}
```

| Value | Description |
|---|---|
| `"user"` | Standard user role |
| `"admin"` | Administrator role |

**Response** `200 OK`
```json
{
  "success": true,
  "message": "User role updated successfully",
  "data": {
    "user_id": 2,
    "new_role": "admin"
  }
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 400 | Missing or invalid role |
| 403 | Cannot change your own role |
| 404 | User not found |

---

### `DELETE /api/admin/users/:id`

Delete a user and all their links (cascade).

**Parameters**

| Param | Type | Description |
|---|---|---|
| id | integer | User ID |

**Response** `200 OK`
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Error Responses**

| Status | Condition |
|---|---|
| 403 | Cannot delete yourself |
| 403 | Cannot delete another admin (must demote first) |
| 404 | User not found |

---

### `GET /api/admin/links`

List all links from all users.

**Response** `200 OK`
```json
{
  "success": true,
  "message": "All links fetched successfully",
  "data": {
    "links": [
      {
        "id": 1,
        "user_id": 1,
        "email": "admin@linkpro.com",
        "original_url": "https://www.google.com",
        "short_code": "ggl123",
        "clicks": 245,
        "created_at": "2026-01-15T08:30:00.000Z"
      }
    ],
    "total": 17
  }
}
```

---

### `DELETE /api/admin/links/:id`

Delete any link by ID.

**Parameters**

| Param | Type | Description |
|---|---|---|
| id | integer | Link ID |

**Response** `200 OK`
```json
{
  "success": true,
  "message": "Link deleted successfully"
}
```

**Error Response**

| Status | Condition |
|---|---|
| 404 | Link not found |

---

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Description of what went wrong"
}
```

### Common Error Status Codes

| Code | Meaning |
|---|---|
| 400 | Bad Request - Invalid input or missing required fields |
| 401 | Unauthorized - Missing or invalid authentication |
| 403 | Forbidden - Insufficient permissions or plan limit reached |
| 404 | Not Found - Resource does not exist |
| 409 | Conflict - Resource already exists (e.g., duplicate email) |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

### Authentication Errors

```json
// Missing JWT token
{
  "success": false,
  "message": "Access denied. No token provided"
}

// Invalid/expired JWT token
{
  "success": false,
  "message": "Token has expired. Please login again"
}

// Missing API key
{
  "success": false,
  "message": "Access denied. No API key provided"
}

// Invalid API key
{
  "success": false,
  "message": "Invalid API key"
}
```

### Validation Errors

```json
// Invalid email
{
  "success": false,
  "message": "Please provide a valid email address"
}

// Short password
{
  "success": false,
  "message": "Password must be at least 6 characters long"
}

// Invalid URL
{
  "success": false,
  "message": "Please provide a valid URL with protocol (http/https)"
}
```

### Plan Limit Error

```json
{
  "success": false,
  "message": "Link limit reached. Please upgrade your plan"
}
```

---

## Rate Limiting

The API enforces global rate limiting on all routes.

| Setting | Default | Env Variable |
|---|---|---|
| Time Window | 15 minutes | `RATE_LIMIT_WINDOW_MS` |
| Max Requests | 100 per window | `RATE_LIMIT_MAX_REQUESTS` |

**Rate limit headers** are included in every response:
- `RateLimit-Limit` - Max requests allowed
- `RateLimit-Remaining` - Requests remaining in current window
- `RateLimit-Reset` - Time when the window resets

**When limit is exceeded** `429 Too Many Requests`:
```json
{
  "success": false,
  "message": "Too many requests, please try again later."
}
```

---

## Quick Start Examples

### Register a User

```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "mypassword"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "mypassword"}'
```

### Create Short URL

```bash
curl -X POST http://localhost:3000/api/create \
  -H "Content-Type: application/json" \
  -H "x-api-key: lp_your_api_key_here" \
  -d '{"originalUrl": "https://www.example.com/long-url"}'
```

### Get My Links

```bash
curl http://localhost:3000/api/links \
  -H "x-api-key: lp_your_api_key_here"
```

### Admin: Get Stats

```bash
curl http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer your_jwt_token_here"
```
