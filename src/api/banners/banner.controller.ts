import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getBanners = async (req: Request, res: Response) => {
  try {
    const { active = 'true' } = req.query;
    
    const where: any = {};
    if (active === 'true') {
      where.isActive = true;
    }

    const banners = await prisma.banner.findMany({
      where,
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.status(200).json(banners);
  } catch (error) {
    
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const getBannerById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const banner = await prisma.banner.findUnique({
      where: { id: id as string }
    });
    
    if (!banner) {
      return res.status(404).json({ error: 'Banner not found' });
    }

    res.status(200).json(banner);
  } catch (error) {
    
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const createBanner = async (req: Request, res: Response) => {
  const { title, subtitle, imageUrl, linkUrl, isActive = true, order = 0 } = req.body;
  try {
    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    const banner = await prisma.banner.create({
      data: {
        title,
        subtitle,
        imageUrl,
        linkUrl,
        isActive,
        order
      },
    });
    
    res.status(201).json(banner);
  } catch (error) {
    
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const updateBanner = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, subtitle, imageUrl, linkUrl, isActive, order } = req.body;
  try {
    const banner = await prisma.banner.update({
      where: { id: id as string },
      data: {
        ...(title !== undefined && { title }),
        ...(subtitle !== undefined && { subtitle }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(linkUrl !== undefined && { linkUrl }),
        ...(isActive !== undefined && { isActive }),
        ...(order !== undefined && { order })
      },
    });
    
    res.status(200).json(banner);
  } catch (error: any) {
    
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'Banner not found' });
    }
    res.status(500).json({ error: 'Something went wrong' });
  }
};

export const deleteBanner = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.banner.delete({ 
      where: { id: id as string } 
    });
    
    res.status(204).send();
  } catch (error: any) {
    
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'Banner not found' });
    }
    res.status(500).json({ error: 'Something went wrong' });
  }
};
// save
