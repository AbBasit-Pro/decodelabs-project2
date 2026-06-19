# DecodeLabs — Project 2: Backend API Development
**Batch 2026 | Powered by DecodeLabs**

---

## Overview
Project 2 is the integration phase — building the application's brain. A full RESTful backend API built with Node.js and Express, implementing the IPO Model, HTTP methods, status codes, two-layer validation, and JSON data exchange.

---

## Files
```
decodelabs-project2/
├── server.js         — Main Express server (all routes + middleware)
├── package.json      — Node.js dependencies
├── public/
│   └── index.html    — Built-in API Tester UI
└── README.md         — This file
```

---

## How to Run

### Step 1 — Install dependencies
```bash
npm install
```

### Step 2 — Start the server
```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

### Step 3 — Open in browser
```
http://localhost:3000        → API Tester UI
http://localhost:3000/api    → API documentation (JSON)
```

---

## API Endpoints

### System
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api` | API info & all endpoints |
| GET | `/api/health` | System health check |
| GET | `/api/status-demo/:code` | Demo any HTTP status code |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/users` | Get all users (`?role=intern` filter) |
| GET | `/api/users/:id` | Get single user |
| GET | `/api/users/:id/posts` | Get all posts by a user (nested route) |
| POST | `/api/users` | Create new user |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |

### Posts
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/posts` | Get all posts (`?userId=1` filter) |
| GET | `/api/posts/:id` | Get single post |
| POST | `/api/posts` | Create new post |
| PUT | `/api/posts/:id` | Update a post |
| DELETE | `/api/posts/:id` | Delete a post |

---

## Concepts Implemented (from PDF)

### IPO Model
- **Input** — JSON request body / URL params / query strings
- **Process** — Validation, business logic, data manipulation
- **Output** — Structured JSON responses with correct status codes

### HTTP Methods (Anatomy of Action)
- `GET` — Retrieval. Safe. Idempotent.
- `POST` — Creation. Unsafe. Non-idempotent.
- `PUT` — Update. Replacement.
- `DELETE` — Removal.

### RESTful Naming (Resources are Nouns)
- ✅ `GET /users` not ~~`GET /getUsers`~~
- ✅ `POST /users` not ~~`POST /createUser`~~
- ✅ `GET /users/{id}/posts` — nested resource route

### The Gatekeeper Rule ("Never Trust the Client")
Two validation layers on every write endpoint:
1. **Syntactic** — Is the format correct? (type, length, email regex)
2. **Semantic** — Is the logic valid? (duplicate email, user exists)

### Status Codes (The Server's Tone)
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

### JSON (The Neurotransmitter)
All data exchanged as `Content-Type: application/json`. Consistent response envelope:
```json
{
  "success": true,
  "status": 200,
  "total": 3,
  "data": [...]
}
```

### Security & Resilience
- CORS enabled for cross-origin frontend connection
- Global 404 handler for unmatched routes
- Global 500 error handler with error logging
- Cascade delete (deleting a user removes their posts)

---

## Example Requests (cURL)

```bash
# Get all users
curl http://localhost:3000/api/users

# Get users filtered by role
curl http://localhost:3000/api/users?role=intern

# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Ali Raza","email":"ali@decodelabs.tech","role":"intern"}'

# Update a user
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Ayesha Khan","email":"ayesha@decodelabs.tech","role":"lead"}'

# Delete a user
curl -X DELETE http://localhost:3000/api/users/3

# Test a status code
curl http://localhost:3000/api/status-demo/404
```

---

## Qualification Criteria Met
- ✅ API endpoints (GET / POST / PUT / DELETE)
- ✅ Handle user input and responses
- ✅ Validate basic data (syntactic + semantic)
- ✅ RESTful naming conventions
- ✅ Correct HTTP status codes
- ✅ JSON data exchange
- ✅ Error handling (400, 404, 409, 500)
- ✅ Built-in API Tester UI

---

*DecodeLabs · decodelabs.tech@gmail.com · Greater Lucknow, India*
