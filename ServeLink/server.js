import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import session from 'express-session';
import { fileURLToPath } from 'url';

import router from './src/routes.js';
import { testConnection } from './src/models/db.js';
import flashMiddleware from './src/middleware/flash.js';
import { ensureAdminUser } from './src/models/users.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Trust Render's proxy when running in production.
if (NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// EJS configuration.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Request logging during development.
app.use((req, res, next) => {
  if (NODE_ENV === 'development') {
    console.log(`${req.method} ${req.url}`);
  }
  next();
});

// Serve CSS, JavaScript, and images from the public directory.
app.use(express.static(path.join(__dirname, 'public')));

// Parse incoming request data.
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration.
app.use(session({
  secret: process.env.SESSION_SECRET || 'development-only-change-this-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000
  }
}));

// Make authentication information available to EJS views.
app.use((req, res, next) => {
  res.locals.NODE_ENV = NODE_ENV;
  res.locals.isLoggedIn = Boolean(req.session?.user);
  res.locals.currentUser = req.session?.user || null;
  res.locals.isAdmin = req.session?.user?.role_name === 'admin';
  next();
});

// Flash messages must run after session middleware.
app.use(flashMiddleware);

// Application routes.
app.use(router);

// 404 handler for routes that do not exist.
app.use((req, res, next) => {
  res.status(404).render('errors/404', {
    title: 'Page Not Found',
    error: 'The page you requested could not be found.'
  });
});

// Global error handler.
app.use((err, req, res, next) => {
  console.error('Error occurred:', err.message);
  console.error(err.stack);

  if (res.headersSent) {
    return next(err);
  }

  const status = Number.isInteger(err.status) ? err.status : 500;

  return res.status(status).render('errors/500', {
    title: 'Server Error',
    error: NODE_ENV === 'production'
      ? 'Something went wrong. Please try again later.'
      : err.message,
    stack: NODE_ENV === 'development' ? err.stack : null
  });
});

// Start the server.
const server = app.listen(port, async () => {
  console.log('-----------------------------------');
  console.log('KYUES SERVER STARTED');
  console.log(`URL: http://127.0.0.1:${port}`);
  console.log(`Environment: ${NODE_ENV}`);
  console.log('-----------------------------------');

  try {
    await testConnection();
    console.log('Database connection successful.');

    const adminId = await ensureAdminUser();
    console.log(`Admin testing account is ready (user ID: ${adminId}).`);
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.error('Check DATABASE_URL in your .env file.');
  }
});

// Graceful shutdown.
const shutdown = (signal) => {
  console.log(`\n${signal} received. Closing server...`);

  server.close(() => {
    console.log('KYUES server closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));