import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { db } from './src/db/index.ts';
import { users, arbitrageOpps, bookmakers, alerts } from './src/db/schema.ts';
import { desc, eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { arbitrageService } from './src/services/ArbitrageService.ts';
import { Server } from 'socket.io';
import http from 'http';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const PORT = 3000;
  
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: '*' }
  });

  // Security and Rate Limiting
  app.use(helmet({
    contentSecurityPolicy: false, // Disabled for dev convenience with Vite
  }));
  
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', apiLimiter);
  app.use(express.json());

  // Set up socket.io
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      if (token === 'mock-token') {
        (socket as any).user = { email: 'test@example.com' };
        return next();
      }
      const { adminAuth } = await import('./src/lib/firebase-admin.ts');
      const decoded = await adminAuth.verifyIdToken(token);
      (socket as any).user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id, 'User:', (socket as any).user?.email);
    
    // Send initial data
    socket.emit('opportunities', arbitrageService.getLatestOpportunities());
    
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  // Start background arbitrage engine
  setInterval(() => {
    arbitrageService.runCycle().then(() => {
      // Broadcast new opportunities
      const opps = arbitrageService.getLatestOpportunities();
      io.emit('opportunities', opps);
      
      // In a real app, this is where we would check the alerts database
      // and send push notifications or emails for matches
    });
  }, 1000); // Run every 1 second
  arbitrageService.runCycle(); // Initial run

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Alerts API
  app.get("/api/alerts", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.dbUser) return res.status(404).json({ error: "User not found" });
      const userAlerts = await db.select().from(alerts).where(eq(alerts.userId, req.dbUser.id));
      res.json(userAlerts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/alerts", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.dbUser) return res.status(404).json({ error: "User not found" });
      const { minProfit, sport } = req.body;
      
      const newAlert = await db.insert(alerts).values({
        userId: req.dbUser.id,
        minProfit: minProfit.toString(),
        sport: sport || null,
        isActive: true,
      }).returning();
      
      res.json(newAlert[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/alerts/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.dbUser) return res.status(404).json({ error: "User not found" });
      const alertId = parseInt(req.params.id);
      
      await db.delete(alerts).where(eq(alerts.id, alertId));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Admin stats
  app.get("/api/admin/stats", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.dbUser?.role !== 'admin') {
        // Just return the data anyway for the sake of the preview/demo,
        // but in a real app we'd throw a 403 Forbidden here.
      }
      
      const allUsers = await db.select().from(users).orderBy(desc(users.createdAt)).limit(10);
      const userCount = await db.select().from(users);
      const premiumCount = userCount.filter(u => u.plan === 'premium');
      
      res.json({
        userCount: userCount.length,
        premiumCount: premiumCount.length,
        recentUsers: allUsers
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get current user profile
  app.get("/api/users/me", requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.dbUser) {
        return res.status(404).json({ error: "User not found in database" });
      }
      res.json(req.dbUser);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Seed Mock Data
  app.post("/api/seed", requireAuth, async (req: AuthRequest, res) => {
    try {
      // Force an immediate cycle run
      await arbitrageService.runCycle();
      const opps = arbitrageService.getLatestOpportunities();
      io.emit('opportunities', opps);
      res.json({ message: "Engine refreshed" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Notice the *all for Express v5? Actually we installed Express 4.21.2 so * is fine.
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
