import express from "express";
import path from 'path';
import { fileURLToPath } from 'url';
import cors from "cors";

import { PORT } from "./config/env.js";
import connectDB  from "./database/mongodb.js";
import { JobProcessor } from './processors/job/processor.js';
import { cache } from './utils/redis.cache.js';

import userRouter from "./routes/user.routes.js";
import bonusRouter from "./routes/bonus.routes.js";
import { handler } from "./telegramBot/controller/index.js";
import { processorService } from './processors/index.js';
import { notificationService } from './notifier/index.js';
import { subscriptionWorkflow } from './workflows/subscriptions.workflow.js';
import feedRoutes from './server/routes/api/v1/feeds.js';
import webhookRouter from "./routes/webhook.routes.js";
import subscriptionRouter from "./subscriptions/routes/subscriptionRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'https://ec2-13-61-190-253.eu-north-1.compute.amazonaws.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files handling
app.use(express.static(path.join(__dirname, 'client/dist'), {
  setHeaders: (res, filepath) => {
    if (filepath.endsWith('.js')) {
      res.set('Content-Type', 'application/javascript');
    } else if (filepath.endsWith('.css')) {
      res.set('Content-Type', 'text/css');
    } else if (filepath.endsWith('.html')) {
      res.set('Content-Type', 'text/html');
    }
    res.set('Cache-Control', 'no-cache');
  }
}));

// API routes
app.use("/api/v1/users", userRouter);
app.use("/api/v1/bonus", bonusRouter);
app.use("/api/v1/feeds", feedRoutes); // Keep only this one
app.use("/api/subscriptions", (req, res, next) => {
    console.log('Subscription route hit:', req.method, req.path);
    next();
}, subscriptionRouter);
// app.use("/api/v1/feeds", feedRouter); // Remove or comment out this line

// Add webhook routes
app.use("/webhooks", webhookRouter);

// Handle Telegram bot webhook
app.post("/", (req, res) => {
  handler(req).then(result => {
    res.status(result.statusCode).send(result.body);
  }).catch(error => {
    console.error("Handler error:", error);
    res.status(500).send('Internal server error');
  });
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Modified server startup
const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();
        console.log('MongoDB Connected in development mode');

        // Verify Redis connection
        const testKey = 'test:connection';
        await cache.set(testKey, 'test', 5);
        const result = await cache.get(testKey);
        if (result !== 'test') {
            throw new Error('Redis connection test failed');
        }
        console.log('Redis Connected successfully');
        
        // Start services
        processorService.start();
        notificationService.start();
        subscriptionWorkflow.start();        
        let port = PORT;
       const server = app.listen(port, '0.0.0.0', async () => {
          console.log(`Server running at http://0.0.0.0:${port}`);
  });
 } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

// Handle graceful shutdown
// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

process.on('SIGINT', async () => {
    console.log('Shutting down...');
    processorService.stop();
    notificationService.stop();
    subscriptionWorkflow.stop();  // Stop subscription workflow
    process.exit();
});

startServer();

export default app;