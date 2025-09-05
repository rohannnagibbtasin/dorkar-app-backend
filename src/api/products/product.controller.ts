import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { 
      categoryId, 
      page = '1', 
      limit = '20',
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};
    
    if (categoryId) {
      where.categoryId = categoryId as string;
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    // Build orderBy clause
    const orderBy: any = {};
    orderBy[sortBy as string] = sortOrder as string;

    // Get total count for pagination
    const total = await prisma.product.count({ where });

    // Get products with pagination
    const products = await prisma.product.findMany({
      where,
      skip,
      take: limitNum,
      orderBy,
      include: { 
        category: true,
        shop: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      },
    });

    // Add review statistics to each product
    const productsWithStats = products.map(product => {
      const reviews = product.reviews;
      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0;

      return {
        ...product,
        seller: product.shop ? {
          id: product.shop.seller.id,
          name: product.shop.name, // Use shop name as seller name
          shopName: product.shop.name,
          sellerName: product.shop.seller.name,
          logo: product.shop.logo // Use actual shop logo from database
        } : null,
        reviewStats: {
          totalReviews,
          averageRating: Math.round(averageRating * 10) / 10 // Round to 1 decimal place
        },
        reviews: undefined, // Remove reviews array from response to keep it clean
        shop: undefined // Remove shop object since we've flattened it to seller
      };
    });

    // Response with pagination info
    const response = {
      products: productsWithStats,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
        hasNextPage: pageNum < Math.ceil(total / limitNum),
        hasPrevPage: pageNum > 1
      }
    };

    res.status(200).json(response);
  } catch (error) {
    
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const product = await prisma.product.findUnique({
      where: { id: id as string },
      include: { 
        category: true,
        shop: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      },
    });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Add review statistics
    const reviews = product.reviews;
    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
      : 0;

    const productWithStats = {
      ...product,
      seller: product.shop ? {
        id: product.shop.seller.id,
        name: product.shop.name, // Use shop name as seller name
        shopName: product.shop.name,
        sellerName: product.shop.seller.name,
        logo: product.shop.logo // Use actual shop logo from database
      } : null,
      reviewStats: {
        totalReviews,
        averageRating: Math.round(averageRating * 10) / 10 // Round to 1 decimal place
      },
      reviews: undefined, // Remove reviews array from response
      shop: undefined // Remove shop object since we've flattened it to seller
    };

    res.status(200).json(productWithStats);
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  const { name, description, price, imageUrl, categoryId } = req.body;
  try {
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        imageUrl,
        categoryId,
      },
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description, price, imageUrl, categoryId } = req.body;
  try {
    const product = await prisma.product.update({
      where: { id: id as string },
      data: {
        name,
        description,
        price,
        imageUrl,
        categoryId,
      },
    });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.product.delete({ where: { id: id as string } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const searchProducts = async (req: Request, res: Response) => {
  try {
    const { q, limit = '20' } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const limitNum = parseInt(limit as string, 10);
    
    // Search products by name and description
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: q as string, mode: 'insensitive' } },
          { description: { contains: q as string, mode: 'insensitive' } }
        ]
      },
      take: limitNum,
      orderBy: {
        createdAt: 'desc'
      },
      include: { 
        category: true,
        shop: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      },
    });

    // Add review statistics to each product
    const productsWithStats = products.map(product => {
      const reviews = product.reviews;
      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0;

      return {
        ...product,
        seller: product.shop ? {
          id: product.shop.seller.id,
          name: product.shop.name, // Use shop name as seller name
          shopName: product.shop.name,
          sellerName: product.shop.seller.name,
          logo: product.shop.logo // Use actual shop logo from database
        } : null,
        reviewStats: {
          totalReviews,
          averageRating: Math.round(averageRating * 10) / 10
        },
        reviews: undefined,
        shop: undefined // Remove shop object since we've flattened it to seller
      };
    });

    res.status(200).json({
      products: productsWithStats,
      searchQuery: q,
      totalResults: productsWithStats.length
    });
  } catch (error) {
    
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const getRecommendedProducts = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // First, get the current product to get its category
    const currentProduct = await prisma.product.findUnique({
      where: { id: id as string },
      select: { categoryId: true, shopId: true }
    });

    if (!currentProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { limit = '8' } = req.query;
    const limitNum = parseInt(limit as string, 10);

    // Strategy for recommendations:
    // 1. Products from the same category (excluding current product)
    // 2. Products from the same shop (excluding current product)
    // 3. Popular products (by reviews) if needed to fill the limit

    // Get products from the same category
    const categoryProducts = await prisma.product.findMany({
      where: {
        categoryId: currentProduct.categoryId,
        id: { not: id as string } // Exclude current product
      },
      take: Math.min(limitNum, 6), // Take up to 6 from category
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        category: true,
        shop: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      }
    });

    let recommendedProducts = [...categoryProducts];

    // If we need more products and the current product has a shop, get products from same shop
    if (recommendedProducts.length < limitNum && currentProduct.shopId) {
      const shopProducts = await prisma.product.findMany({
        where: {
          shopId: currentProduct.shopId,
          id: { 
            not: id as string, // Exclude current product
            notIn: recommendedProducts.map(p => p.id) // Exclude already selected products
          }
        },
        take: limitNum - recommendedProducts.length,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          category: true,
          shop: {
            include: {
              seller: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          },
          reviews: {
            select: {
              rating: true
            }
          }
        }
      });

      recommendedProducts = [...recommendedProducts, ...shopProducts];
    }

    // If we still need more products, get popular products (most reviewed)
    if (recommendedProducts.length < limitNum) {
      const popularProducts = await prisma.product.findMany({
        where: {
          id: { 
            not: id as string, // Exclude current product
            notIn: recommendedProducts.map(p => p.id) // Exclude already selected products
          }
        },
        take: limitNum - recommendedProducts.length,
        orderBy: {
          createdAt: 'desc' // Could be enhanced with review count sorting
        },
        include: {
          category: true,
          shop: {
            include: {
              seller: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          },
          reviews: {
            select: {
              rating: true
            }
          }
        }
      });

      recommendedProducts = [...recommendedProducts, ...popularProducts];
    }

    // Add review statistics to each product
    const productsWithStats = recommendedProducts.map(product => {
      const reviews = product.reviews;
      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0;

      return {
        ...product,
        seller: product.shop ? {
          id: product.shop.seller.id,
          name: product.shop.name,
          shopName: product.shop.name,
          sellerName: product.shop.seller.name,
          logo: product.shop.logo
        } : null,
        reviewStats: {
          totalReviews,
          averageRating: Math.round(averageRating * 10) / 10
        },
        rating: Math.round(averageRating * 10) / 10, // Add rating field for easier access
        reviewCount: totalReviews, // Add reviewCount field for easier access
        reviews: undefined,
        shop: undefined
      };
    });

    res.status(200).json({
      products: productsWithStats,
      totalResults: productsWithStats.length,
      productId: id
    });
  } catch (error) {
    console.error('Error getting recommended products:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
};
