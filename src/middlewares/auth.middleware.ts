import type { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'SOME_SUPER_SECRET_KEY_THAT_IS_LONG_ENOUGH';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
  userId?: string; // Add userId for easier access
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    (req as AuthRequest).user = {
      userId: decoded.userId,
      role: decoded.role
    };
    (req as any).userId = decoded.userId;
    (req as any).userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Export alias for backward compatibility
export const authenticateToken = authMiddleware;
