import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';
import { getOrCreateUser } from '../db/users.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: any; // The postgres user record
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    if (token === 'mock-token') {
      req.user = { uid: 'mock-uid', email: 'test@example.com' } as any;
      let dbUser = await getOrCreateUser('mock-uid', 'test@example.com');
      
      // Upgrade mock user to admin for testing purposes
      if (dbUser.role !== 'admin') {
        const { db } = await import('../db/index.ts');
        const { users } = await import('../db/schema.ts');
        const { eq } = await import('drizzle-orm');
        const updated = await db.update(users).set({ role: 'admin' }).where(eq(users.id, dbUser.id)).returning();
        dbUser = updated[0];
      }
      
      req.dbUser = dbUser;
      return next();
    }

    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    
    // Ensure the user is synced to the database
    if (decodedToken.email) {
      const dbUser = await getOrCreateUser(decodedToken.uid, decodedToken.email);
      req.dbUser = dbUser;
    }
    
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
