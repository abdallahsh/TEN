import express from "express";
import path from 'path';
import { fileURLToPath } from 'url';
import cors from "cors";

import { PORT } from "./config/env.js";
import connectDB  from "./database/mongodb.js";
import { JobProcessor } from './processors/job/processor.js';
import { cache } from './utils/redis.cache.js';

import userRouter from "./routes/user.routes.js";
import { handler } from "./telegramBot/controller/index.js";
import { processorService } from './processors/index.js';
import { notificationService } from './notifier/index.js';
import { subscriptionWorkflow } from './workflows/subscriptions.workflow.js';
import feedRoutes from './server/routes/api/v1/feeds.js';
import webhookRouter from "./routes/webhook.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'https://1da9-156-199-1-129.ngrok-free.app'],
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
app.use("/api/v1/feeds", feedRoutes); // Keep only this one
// app.use("/api/v1/feeds", feedRouter); // Remove or comment out this line

// Add webhook routes
app.use("/webhooks", webhookRouter);

// Handle Telegram bot webhook
app.post("/", (req, res) => {
  handler(req).then(result => res.send(result));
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
        const server = app.listen(port, async () => {
            console.log(`Server running at http://localhost:${port}`);
        }).on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.log(`Port ${port} is busy, trying port ${port + 1}`);
                port++;
                server.listen(port);
            } else {
                console.error("Server startup failed:", err);
                process.exit(1);
            }
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down...');
    processorService.stop();
    notificationService.stop();
    subscriptionWorkflow.stop();  // Stop subscription workflow
    process.exit();
});

startServer();

export default app;