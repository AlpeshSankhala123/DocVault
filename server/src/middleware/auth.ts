import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, UserRole } from '../models/User';

export interface AuthRequest extends Request {
  user?: { id: string; role: UserRole; company?: string };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) { res.status(401).json({ message: 'Auth required' }); return; }
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET || 'secret') as {
      id: string; role: UserRole; company?: string;
    };
    const user = await User.findById(decoded.id).select('-password');
    if (!user) { res.status(401).json({ message: 'User not found' }); return; }
    req.user = { id: user._id.toString(), role: user.role, company: user.company };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export const authorize = (...roles: UserRole[]) => (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403).json({ message: 'Insufficient permissions' });
    return;
  }
  next();
};
