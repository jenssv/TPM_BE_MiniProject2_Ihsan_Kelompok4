// app.js

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import appConfig from './src/config/app.config.js';
import apiRoutes from './src/routes/index.js';
import { notFoundHandler, errorHandler } from './src/middlewares/errorHandler.js';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const app = express();


app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || appConfig.corsOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type'],
  }),
);

app.use(express.json({ limit: '100kb' }));

if (!appConfig.isProduction) {
  app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on('finish', () => {
      if (req.originalUrl.startsWith('/api')) {
        console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
      }
    });
    next();
  });
}

// REST API
app.use('/api', apiRoutes);

app.use(express.static(path.join(rootDir, 'client')));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
