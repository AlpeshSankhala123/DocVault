import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth';

const signToken = (user: { _id: { toString(): string }; role: string; company?: string }) => {
  const options: SignOptions = { expiresIn: '7d' };
  return jwt.sign(
    { id: user._id.toString(), role: user.role, company: user.company },
    process.env.JWT_SECRET || 'secret',
    options
  );
};

export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }
  res.json({
    token: signToken(user),
    user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role, company: user.company },
  });
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await User.findById(req.user?.id).select('-password');
  res.json(user);
};
