import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../../middlewares/auth.middleware';

const prisma = new PrismaClient();

// Seller Registration (simplified for now)
export const registerSeller = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create seller account (without role for now)
    const seller = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword
      }
    });

    // Generate token
    const token = jwt.sign(
      { userId: seller.id, role: 'SELLER' },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Seller account created successfully',
      token,
      seller: {
        id: seller.id,
        name: seller.name,
        email: seller.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Seller Login
export const loginSeller = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find seller
    const seller = await prisma.user.findUnique({
      where: { email }
    });

    if (!seller) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, seller.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: seller.id, role: 'SELLER' },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      seller: {
        id: seller.id,
        name: seller.name,
        email: seller.email
      }
    });
  } catch (error) {
    
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Categories for Shop Creation
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany();
    res.json({ categories });
  } catch (error) {
    
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Test endpoint to verify seller API is working
export const testSeller = async (req: Request, res: Response) => {
  res.json({ message: 'Seller API is working!' });
};
