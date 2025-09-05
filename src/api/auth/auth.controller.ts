import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AuthRequest } from '../../middlewares/auth.middleware.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const register = async (req: Request, res: Response) => {
  const { email, password, name } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    });

    // Generate JWT token for the newly created user
    const token = jwt.sign({ userId: user.id, role: 'CUSTOMER' }, process.env.JWT_SECRET as string, {
      expiresIn: '24h', // Extended to 24 hours for better development experience
    });

    const response = { 
      message: 'User created successfully', 
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    };
    
    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ error: 'User already exists' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const token = jwt.sign({ userId: user.id, role: 'CUSTOMER' }, process.env.JWT_SECRET as string, {
      expiresIn: '24h', // Extended to 24 hours for better development experience
    });

    res.status(200).json({ message: 'Login successful', token });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId; // userId is set by authMiddleware

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true }, // Select specific fields to return
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};
