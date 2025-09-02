import { Request, Response, NextFunction } from 'express';
import { verifyJwt } from '../utils/jwt.util';

/**
 * Expects Authorization: Bearer <token>
 * Attaches 'user' object on req: { userId, email }
 */
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ ok: false, message: 'Missing token' });
    }
    const token = header.split(' ')[1];
    const payload = verifyJwt(token);
    // attach user to req — TypeScript augmentation is in src/types/express.d.ts
    (req as any).user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ ok: false, message: 'Invalid or expired token' });
  }
};

export default authMiddleware;
