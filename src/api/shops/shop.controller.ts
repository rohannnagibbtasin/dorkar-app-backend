import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getShops = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, categoryId } = req.query;
    
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (categoryId) {
      where.categoryId = categoryId as string;
    }

    const [shops, total] = await Promise.all([
      prisma.shop.findMany({
        where,
        include: {
          category: true,
          seller: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              products: true
            }
          }
        },
        skip,
        take: limitNum,
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.shop.count({ where })
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      shops,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      }
    });
  } catch (error) {
    console.error('Error fetching shops:', error);
    res.status(500).json({ 
      message: 'Failed to fetch shops',
      error: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
};

export const getShopById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: 'Shop ID is required' });
    }

    const shop = await prisma.shop.findUnique({
      where: { id },
      include: {
        category: true,
        seller: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            products: true
          }
        }
      }
    });

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    res.json(shop);
  } catch (error) {
    console.error('Error fetching shop:', error);
    res.status(500).json({ 
      message: 'Failed to fetch shop',
      error: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
};

export const getShopProducts = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    if (!id) {
      return res.status(400).json({ message: 'Shop ID is required' });
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // First verify shop exists
    const shop = await prisma.shop.findUnique({
      where: { id }
    });

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: { shopId: id },
        include: {
          category: true,
          shop: {
            include: {
              seller: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          }
        },
        skip,
        take: limitNum,
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.product.count({ 
        where: { shopId: id }
      })
    ]);

    // Transform products to include seller information
    const transformedProducts = products.map((product: any) => ({
      ...product,
      seller: {
        id: product.shop.seller.id,
        name: product.shop.name,
        shopName: product.shop.name,
        sellerName: product.shop.seller.name,
        logo: product.shop.logo
      }
    }));

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      products: transformedProducts,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      }
    });
  } catch (error) {
    console.error('Error fetching shop products:', error);
    res.status(500).json({ 
      message: 'Failed to fetch shop products',
      error: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
};
