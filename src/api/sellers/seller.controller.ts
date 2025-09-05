import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../../middlewares/auth.middleware.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Seller Registration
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

    // Create seller account (without role field for now)
    const seller = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword
      }
    });

    // Generate token with seller role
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
        email: seller.email,
        role: 'SELLER'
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
        email: seller.email,
        role: 'SELLER'
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create Shop (Simplified version until Prisma types are updated)
export const createShop = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, categoryId } = req.body;
    const sellerId = req.user?.userId;

    if (!name || !categoryId) {
      return res.status(400).json({ message: 'Shop name and category are required' });
    }

    if (!sellerId) {
      return res.status(401).json({ message: 'Seller authentication required' });
    }

    // Verify seller exists
    const seller = await prisma.user.findUnique({
      where: { id: sellerId }
    });

    if (!seller) {
      return res.status(403).json({ message: 'Seller not found' });
    }

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    // For now, return success without actually creating shop until Prisma types are updated
    res.status(201).json({
      message: 'Shop creation endpoint ready - will be implemented once Prisma types are updated',
      shopData: {
        name,
        description,
        categoryId,
        sellerId,
        categoryName: category.name
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Seller's Shops (Simplified)
export const getSellerShops = async (req: AuthRequest, res: Response) => {
  try {
    const sellerId = req.user?.userId;

    if (!sellerId) {
      return res.status(401).json({ message: 'Seller authentication required' });
    }

    // For now, return empty array until Prisma types are updated
    res.json({ 
      message: 'Shops endpoint ready - will be implemented once Prisma types are updated',
      shops: [],
      sellerId 
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Add Product to Shop (Simplified)
export const addProductToShop = async (req: AuthRequest, res: Response) => {
  try {
    const { shopId } = req.params;
    const { name, description, price, imageUrl, categoryId } = req.body;
    const sellerId = req.user?.userId;

    if (!name || !price || !categoryId) {
      return res.status(400).json({ message: 'Product name, price, and category are required' });
    }

    if (!sellerId) {
      return res.status(401).json({ message: 'Seller authentication required' });
    }

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    // For now, return success without creating product until Prisma types are updated
    res.status(201).json({
      message: 'Product creation endpoint ready - will be implemented once Prisma types are updated',
      productData: {
        name,
        description: description || '',
        price: parseFloat(price),
        imageUrl: imageUrl || '',
        categoryId,
        shopId,
        sellerId
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Seller's Products (Simplified)
export const getSellerProducts = async (req: AuthRequest, res: Response) => {
  try {
    const sellerId = req.user?.userId;

    if (!sellerId) {
      return res.status(401).json({ message: 'Seller authentication required' });
    }

    // For now, return empty array until Prisma types are updated
    res.json({ 
      message: 'Products endpoint ready - will be implemented once Prisma types are updated',
      products: [],
      sellerId 
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};
