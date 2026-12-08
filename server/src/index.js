// import 'dotenv/config';
// import express from 'express';
// import cors from 'cors';
// import mongoose from 'mongoose';
// import path from 'path';
// import fs from 'fs';
// import api from './routes/api.js';
// import { ensureAdmin, seedIfEmpty, syncPortfolioContent } from './seed.js';

// const app = express();
// const PORT = process.env.PORT || 5000;

// if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'change-this-secret';

// app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || true }));
// app.use(express.json({ limit: '5mb' }));
// app.use('/uploads', express.static(path.resolve('uploads'), { maxAge: '7d' }));
// app.use('/api', api);

// // In production, serve the built React app from ../client/dist
// const dist = path.resolve('../client/dist');
// if (fs.existsSync(dist)) {
//   app.use(express.static(dist));
//   app.get(/^(?!\/api|\/uploads).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
// }

// app.use((err, _req, res, _next) => {
//   console.error(err);
//   res.status(err.status || (err.name === 'MulterError' ? 400 : 500)).json({ message: err.code === 11000 ? 'A record with that value already exists' : err.message || 'Server error' });
// });

// mongoose
//   .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nafees_portfolio')
//   .then(async () => {
//     await ensureAdmin();
//     await seedIfEmpty();
//     await syncPortfolioContent();
//     app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
//   })
//   .catch((e) => {
//     console.error('MongoDB connection failed:', e.message);
//     process.exit(1);
//   });



import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

import api from './routes/api.js';

import {
  connectDB,
  ensureAdmin,
  seedIfEmpty,
  syncPortfolioContent,
} from './seed.js';

// ==========================================
// EXPRESS APPLICATION
// ==========================================

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// ENVIRONMENT CONFIGURATION
// ==========================================

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production');
  }
  console.warn('JWT_SECRET is missing. Set a strong secret before deployment.');
  process.env.JWT_SECRET = 'dev-only-unsafe-secret';
}

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(',') || true,
  })
);

app.use(express.json({ limit: '5mb' }));

app.use(
  '/uploads',
  express.static(path.resolve('uploads'), {
    maxAge: '7d',
  })
);

app.use('/api', api);

// ==========================================
// SERVE REACT PRODUCTION BUILD
// ==========================================

// In production, serve the built React app
// from ../client/dist

const dist = path.resolve('../client/dist');

if (fs.existsSync(dist)) {
  app.use(express.static(dist));

  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(dist, 'index.html'));
  });
}

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(err.status || (err.name === 'MulterError' ? 400 : 500)).json({
    message:
      err.code === 11000
        ? 'A record with that value already exists'
        : err.message || 'Server error',
  });
});

// ==========================================
// DATABASE CONNECTION AND SERVER STARTUP
// ==========================================

async function startServer() {
  try {
    // Connect to MongoDB and print connection details
    await connectDB();

    // Ensure admin account exists
    await ensureAdmin();

    // Seed collections only if empty
    await seedIfEmpty();

    // Synchronize portfolio content
    await syncPortfolioContent();

    // Start Express server
    app.listen(PORT, () => {
      console.log('====================================');
      console.log('Server Started Successfully');
      console.log(`API URL      : http://localhost:${PORT}`);
      console.log(`Environment  : ${process.env.NODE_ENV || 'development'}`);
      console.log('====================================');
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
}

// ==========================================
// START APPLICATION
// ==========================================

startServer();
