import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import api from './api/index.js';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

// Custom logging middleware
const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const userAgent = req.get('User-Agent') || 'Unknown';
  const ip = req.ip || req.connection.remoteAddress;
  
  // Log the incoming request
  console.log(`\n🚀 [${timestamp}] ${method} ${url}`);
  console.log(`   📱 User-Agent: ${userAgent.includes('Expo') ? '📱 Mobile App' : userAgent}`);
  console.log(`   🌐 IP: ${ip}`);
  
  // Log request headers (only important ones)
  if (req.get('Authorization')) {
    console.log(`   🔐 Auth: ${req.get('Authorization')?.substring(0, 20)}...`);
  }
  
  // Log request body for POST/PUT/PATCH (but hide sensitive data)
  if (['POST', 'PUT', 'PATCH'].includes(method) && req.body) {
    const sanitizedBody = { ...req.body };
    if (sanitizedBody.password) sanitizedBody.password = '***';
    if (sanitizedBody.token) sanitizedBody.token = '***';
    console.log(`   📦 Body:`, sanitizedBody);
  }

  // Log query parameters
  if (Object.keys(req.query).length > 0) {
    console.log(`   🔍 Query:`, req.query);
  }

  // Capture the start time
  const startTime = Date.now();

  // Override res.json to log the response
  const originalJson = res.json;
  res.json = function(body: any) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    const statusCode = res.statusCode;
    
    // Log the response
    if (statusCode >= 200 && statusCode < 300) {
      console.log(`   ✅ Response: ${statusCode} (${duration}ms)`);
    } else if (statusCode >= 400 && statusCode < 500) {
      console.log(`   ⚠️  Response: ${statusCode} (${duration}ms)`);
      console.log(`   ❌ Error:`, body);
    } else if (statusCode >= 500) {
      console.log(`   🔥 Response: ${statusCode} (${duration}ms)`);
      console.log(`   💥 Server Error:`, body);
    }
    
    return originalJson.call(this, body);
  };

  // Override res.send to log the response for non-JSON responses
  const originalSend = res.send;
  res.send = function(body: any) {
    if (!res.headersSent && res.get('Content-Type')?.includes('application/json') === false) {
      const endTime = Date.now();
      const duration = endTime - startTime;
      const statusCode = res.statusCode;
      
      if (statusCode >= 200 && statusCode < 300) {
        console.log(`   ✅ Response: ${statusCode} (${duration}ms)`);
      } else {
        console.log(`   ❌ Response: ${statusCode} (${duration}ms)`);
      }
    }
    
    return originalSend.call(this, body);
  };

  next();
};

// Error handling middleware
const errorLogger = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.log(`\n💥 [ERROR] ${req.method} ${req.originalUrl}`);
  console.log(`   🔥 Error Message: ${err.message}`);
  console.log(`   📋 Stack Trace: ${err.stack}`);
  
  if (!res.headersSent) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      timestamp: new Date().toISOString()
    });
  }
};

app.use(cors());
app.use(express.json());

// Add the logging middleware before API routes
app.use(loggerMiddleware);

app.use('/api', api);

app.get('/', (req: Request, res: Response) => {
  res.send('Express + TypeScript Server');
});

// Add error logging middleware after routes
app.use(errorLogger);

app.listen(Number(port), '0.0.0.0', () => {
  console.log(`⚡️[server]: Server is running at http://localhost:${port}`);
  console.log(`🔍[logger]: Request logging is enabled`);
  console.log(`📱[mobile]: Mobile app can connect to http://192.168.0.103:${port}`);
});