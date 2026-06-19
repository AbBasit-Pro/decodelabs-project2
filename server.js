/* ============================================================
   DecodeLabs — Project 2: Backend API Development
   Batch 2026 | Powered by DecodeLabs
   Stack: Node.js + Express
   Concepts: REST, IPO Model, HTTP Methods, Status Codes,
             Validation (Syntactic + Semantic), JSON, CORS
   ============================================================ */

'use strict';

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ------------------------------------------------------------------ */
/*  MIDDLEWARE  (The Gatekeeper Layer)                                  */
/* ------------------------------------------------------------------ */
app.use(cors());                          // Allow cross-origin requests
app.use(express.json());                  // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // Serve frontend

/* Request logger — every hit logged to console */
app.use((req, _res, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${req.method} ${req.path}`);
  next();
});

/* ------------------------------------------------------------------ */
/*  IN-MEMORY DATA STORE  (Temporal Lobe — Memory Storage)             */
/*  In Project 3 this gets replaced with a real database.              */
/* ------------------------------------------------------------------ */
let users = [
  { id: 1, name: 'Ayesha Khan',   email: 'ayesha@decodelabs.tech', role: 'intern',  createdAt: '2026-06-01T08:00:00Z' },
  { id: 2, name: 'Rahul Verma',   email: 'rahul@decodelabs.tech',  role: 'intern',  createdAt: '2026-06-01T09:00:00Z' },
  { id: 3, name: 'Sara Mehta',    email: 'sara@decodelabs.tech',   role: 'lead',    createdAt: '2026-06-01T10:00:00Z' },
];

let posts = [
  { id: 1, userId: 1, title: 'My first responsive layout',  body: 'Built Project 1 today. CSS Grid is amazing!', createdAt: '2026-06-02T10:00:00Z' },
  { id: 2, userId: 2, title: 'Mobile-first is a mindset',   body: 'Project 1 taught me to start from 320px.',    createdAt: '2026-06-02T11:00:00Z' },
  { id: 3, userId: 1, title: 'Now building the backend',    body: 'Project 2 starts with understanding REST.',    createdAt: '2026-06-03T08:00:00Z' },
];

let nextUserId = 4;
let nextPostId = 4;

/* ------------------------------------------------------------------ */
/*  VALIDATION HELPERS  (The Gatekeeper Rule — Never Trust the Client) */
/* ------------------------------------------------------------------ */

/** Syntactic Validation: Is the format correct? */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function validateUserBody(body) {
  const errors = [];
  if (!body.name  || String(body.name).trim().length < 2)  errors.push('name must be at least 2 characters');
  if (!body.email || !validateEmail(body.email))            errors.push('email must be a valid email address');
  if (body.role && !['intern', 'lead', 'admin'].includes(body.role))
    errors.push('role must be one of: intern, lead, admin');
  return errors;
}

function validatePostBody(body) {
  const errors = [];
  if (!body.title || String(body.title).trim().length < 3)  errors.push('title must be at least 3 characters');
  if (!body.body  || String(body.body).trim().length  < 5)  errors.push('body must be at least 5 characters');
  if (!body.userId)                                          errors.push('userId is required');
  return errors;
}

/* ------------------------------------------------------------------ */
/*  RESPONSE HELPERS  (Communicating State — The Server's Tone)        */
/* ------------------------------------------------------------------ */
const respond = {
  ok:           (res, data, meta = {})   => res.status(200).json({ success: true,  status: 200, ...meta, data }),
  created:      (res, data)              => res.status(201).json({ success: true,  status: 201, message: 'Resource created successfully', data }),
  noContent:    (res)                    => res.status(204).send(),
  badRequest:   (res, errors)            => res.status(400).json({ success: false, status: 400, message: 'Bad Request', errors: Array.isArray(errors) ? errors : [errors] }),
  unauthorized: (res, msg = 'Unauthorized — provide a valid API key') => res.status(401).json({ success: false, status: 401, message: msg }),
  forbidden:    (res, msg = 'Forbidden — you do not have permission') => res.status(403).json({ success: false, status: 403, message: msg }),
  notFound:     (res, resource = 'Resource') => res.status(404).json({ success: false, status: 404, message: `${resource} not found` }),
  conflict:     (res, msg)               => res.status(409).json({ success: false, status: 409, message: msg }),
  serverError:  (res, err)               => res.status(500).json({ success: false, status: 500, message: 'Internal Server Error', error: err.message }),
};

/* ================================================================== */
/*  ROUTES                                                              */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/*  ROOT — Health Check / API Info                                      */
/* ------------------------------------------------------------------ */
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'DecodeLabs Project 2 — Backend API is running',
    version: '1.0.0',
    batch:   '2026',
    endpoints: {
      users: {
        'GET    /api/users':          'Get all users (supports ?role= filter)',
        'GET    /api/users/:id':      'Get a single user by ID',
        'POST   /api/users':          'Create a new user',
        'PUT    /api/users/:id':      'Update a user (full replacement)',
        'DELETE /api/users/:id':      'Delete a user',
      },
      posts: {
        'GET    /api/posts':          'Get all posts (supports ?userId= filter)',
        'GET    /api/posts/:id':      'Get a single post by ID',
        'GET    /api/users/:id/posts':'Get all posts by a specific user',
        'POST   /api/posts':          'Create a new post',
        'PUT    /api/posts/:id':      'Update a post (full replacement)',
        'DELETE /api/posts/:id':      'Delete a post',
      },
      system: {
        'GET    /api/health':         'System health check',
        'GET    /api/status-demo/:code': 'Demo an HTTP status code response',
      },
    },
  });
});

/* ------------------------------------------------------------------ */
/*  HEALTH CHECK                                                        */
/* ------------------------------------------------------------------ */
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success:   true,
    status:    200,
    message:   'System pulse: STABLE',
    uptime:    `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    memory:    `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
    store: {
      users: users.length,
      posts: posts.length,
    },
  });
});

/* ------------------------------------------------------------------ */
/*  STATUS CODE DEMO ENDPOINT                                           */
/* ------------------------------------------------------------------ */
app.get('/api/status-demo/:code', (req, res) => {
  const code = parseInt(req.params.code, 10);
  const demos = {
    200: { message: '200 OK — Request succeeded. Data returned.' },
    201: { message: '201 Created — New resource was successfully created.' },
    204: { message: '204 No Content — Success, but nothing to return.' },
    400: { message: '400 Bad Request — The client sent malformed data.' },
    401: { message: '401 Unauthorized — Authentication is required.' },
    403: { message: '403 Forbidden — Authenticated but not permitted.' },
    404: { message: '404 Not Found — The resource does not exist.' },
    409: { message: '409 Conflict — Resource already exists.' },
    429: { message: '429 Too Many Requests — Rate limit exceeded.' },
    500: { message: '500 Internal Server Error — Something broke server-side.' },
  };
  if (!demos[code]) {
    return res.status(400).json({ success: false, message: 'Unsupported demo code. Try: 200, 201, 204, 400, 401, 403, 404, 409, 429, 500' });
  }
  if (code === 204) return res.status(204).send();
  res.status(code).json({ success: code < 400, status: code, ...demos[code] });
});

/* ================================================================== */
/*  USERS RESOURCE  —  RESTful Naming: nouns, not verbs                */
/* ================================================================== */

/* GET /api/users — retrieve all users, optional ?role= filter */
app.get('/api/users', (req, res) => {
  try {
    let result = [...users];
    if (req.query.role) {
      result = result.filter(u => u.role === req.query.role);
    }
    respond.ok(res, result, { total: result.length });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* GET /api/users/:id — retrieve one user */
app.get('/api/users/:id', (req, res) => {
  try {
    const id   = parseInt(req.params.id, 10);
    const user = users.find(u => u.id === id);
    if (!user) return respond.notFound(res, 'User');
    respond.ok(res, user);
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* POST /api/users — create a new user */
app.post('/api/users', (req, res) => {
  try {
    /* Syntactic validation */
    const errors = validateUserBody(req.body);
    if (errors.length) return respond.badRequest(res, errors);

    /* Semantic validation: duplicate email check */
    const emailExists = users.some(u => u.email.toLowerCase() === req.body.email.trim().toLowerCase());
    if (emailExists) return respond.conflict(res, 'A user with this email already exists');

    const newUser = {
      id:        nextUserId++,
      name:      String(req.body.name).trim(),
      email:     String(req.body.email).trim().toLowerCase(),
      role:      req.body.role || 'intern',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    respond.created(res, newUser);
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* PUT /api/users/:id — full replacement update */
app.put('/api/users/:id', (req, res) => {
  try {
    const id    = parseInt(req.params.id, 10);
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return respond.notFound(res, 'User');

    const errors = validateUserBody(req.body);
    if (errors.length) return respond.badRequest(res, errors);

    /* Semantic: duplicate email but not self */
    const emailExists = users.some(u => u.email.toLowerCase() === req.body.email.trim().toLowerCase() && u.id !== id);
    if (emailExists) return respond.conflict(res, 'Another user already holds this email');

    users[index] = {
      ...users[index],
      name:  String(req.body.name).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      role:  req.body.role || users[index].role,
    };
    respond.ok(res, users[index], { message: 'User updated successfully' });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* DELETE /api/users/:id — remove a user */
app.delete('/api/users/:id', (req, res) => {
  try {
    const id    = parseInt(req.params.id, 10);
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return respond.notFound(res, 'User');

    const deleted = users.splice(index, 1)[0];
    /* Also remove their posts (cascade) */
    posts = posts.filter(p => p.userId !== id);
    respond.ok(res, deleted, { message: 'User deleted successfully' });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* ================================================================== */
/*  POSTS RESOURCE                                                      */
/* ================================================================== */

/* GET /api/posts — retrieve all posts, optional ?userId= filter */
app.get('/api/posts', (req, res) => {
  try {
    let result = [...posts];
    if (req.query.userId) {
      const uid = parseInt(req.query.userId, 10);
      result = result.filter(p => p.userId === uid);
    }
    /* Attach author name to each post */
    result = result.map(p => ({
      ...p,
      author: (users.find(u => u.id === p.userId) || {}).name || 'Unknown',
    }));
    respond.ok(res, result, { total: result.length });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* GET /api/posts/:id — retrieve one post */
app.get('/api/posts/:id', (req, res) => {
  try {
    const id   = parseInt(req.params.id, 10);
    const post = posts.find(p => p.id === id);
    if (!post) return respond.notFound(res, 'Post');
    const author = users.find(u => u.id === post.userId);
    respond.ok(res, { ...post, author: author ? author.name : 'Unknown' });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* GET /api/users/:id/posts — nested resource route */
app.get('/api/users/:id/posts', (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const user   = users.find(u => u.id === userId);
    if (!user) return respond.notFound(res, 'User');

    const userPosts = posts.filter(p => p.userId === userId);
    respond.ok(res, userPosts, { user: user.name, total: userPosts.length });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* POST /api/posts — create a new post */
app.post('/api/posts', (req, res) => {
  try {
    const errors = validatePostBody(req.body);
    if (errors.length) return respond.badRequest(res, errors);

    /* Semantic: user must exist */
    const userId = parseInt(req.body.userId, 10);
    const user   = users.find(u => u.id === userId);
    if (!user) return respond.notFound(res, 'User (userId does not match any existing user)');

    const newPost = {
      id:        nextPostId++,
      userId,
      title:     String(req.body.title).trim(),
      body:      String(req.body.body).trim(),
      createdAt: new Date().toISOString(),
    };
    posts.push(newPost);
    respond.created(res, { ...newPost, author: user.name });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* PUT /api/posts/:id — update a post */
app.put('/api/posts/:id', (req, res) => {
  try {
    const id    = parseInt(req.params.id, 10);
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) return respond.notFound(res, 'Post');

    const errors = validatePostBody(req.body);
    if (errors.length) return respond.badRequest(res, errors);

    posts[index] = {
      ...posts[index],
      title: String(req.body.title).trim(),
      body:  String(req.body.body).trim(),
    };
    respond.ok(res, posts[index], { message: 'Post updated successfully' });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* DELETE /api/posts/:id — remove a post */
app.delete('/api/posts/:id', (req, res) => {
  try {
    const id    = parseInt(req.params.id, 10);
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) return respond.notFound(res, 'Post');

    const deleted = posts.splice(index, 1)[0];
    respond.ok(res, deleted, { message: 'Post deleted successfully' });
  } catch (err) {
    respond.serverError(res, err);
  }
});

/* ================================================================== */
/*  GLOBAL ERROR HANDLERS                                               */
/* ================================================================== */

/* 404 — Route not matched */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status:  404,
    message: `Route ${req.method} ${req.path} not found. Visit GET /api for all endpoints.`,
  });
});

/* 500 — Uncaught errors */
app.use((err, _req, res, _next) => {
  console.error('[SERVER ERROR]', err);
  respond.serverError(res, err);
});

/* ================================================================== */
/*  START SERVER                                                        */
/* ================================================================== */
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════════╗');
  console.log('  ║   DecodeLabs — Project 2: Backend API        ║');
  console.log('  ║   Batch 2026 | Powered by DecodeLabs         ║');
  console.log(`  ║   Server running at http://localhost:${PORT}    ║`);
  console.log('  ║   API docs at   http://localhost:' + PORT + '/api    ║');
  console.log('  ╚══════════════════════════════════════════════╝');
  console.log('');
});

module.exports = app;
