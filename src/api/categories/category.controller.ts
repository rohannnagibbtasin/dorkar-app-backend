import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        name: 'asc',
      },
    });

    // Map categories to include default values for missing fields
    const categoriesWithDefaults = categories.map((category: any) => ({
      id: category.id,
      name: category.name,
      nameLocal: category.nameLocal || getDefaultLocalName(category.name),
      icon: category.icon || getDefaultIcon(category.name),
      description: category.description || `${category.name} category`,
    }));

    res.json(categoriesWithDefaults);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// Helper functions for default values
const getDefaultLocalName = (categoryName: string): string => {
  const localNameMap: { [key: string]: string } = {
    'grocery': 'মুদির দোকান',
    'pharmacy': 'ফার্মেসি',
    'fashion & garments': 'ফ্যাশন ও পোশাক',
    'mobile shop': 'মোবাইল দোকান',
    'restaurant & food': 'রেস্টুরেন্ট ও খাবার',
    'library & stationery': 'লাইব্রেরি ও স্টেশনারি',
    'furniture': 'আসবাবপত্র',
  };
  return localNameMap[categoryName.toLowerCase()] || categoryName;
};

const getDefaultIcon = (categoryName: string): string => {
  const iconMap: { [key: string]: string } = {
    'grocery': '🛒',
    'pharmacy': '💊',
    'fashion & garments': '👗',
    'mobile shop': '📱',
    'restaurant & food': '🍽️',
    'library & stationery': '📚',
    'furniture': '🪑',
  };
  return iconMap[categoryName.toLowerCase()] || '📦';
};

export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Category ID is required' });
    }
    
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        products: true,
      },
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch category' });
  }
};

export const getCategoryProducts = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    if (!id) {
      return res.status(400).json({ error: 'Category ID is required' });
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const products = await prisma.product.findMany({
      where: { categoryId: id },
      skip,
      take: Number(limit),
      include: {
        category: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    const total = await prisma.product.count({
      where: { categoryId: id },
    });

    res.json({
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch category products' });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  const { name, nameLocal, icon, description } = req.body;
  try {
    const category = await prisma.category.create({
      data: {
        name,
        ...(nameLocal && { nameLocal }),
        ...(icon && { icon }),
        ...(description && { description }),
      },
    });
    res.status(201).json(category);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to create category' });
  }
};
