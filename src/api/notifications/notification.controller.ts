import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import type { AuthRequest } from '../../middlewares/auth.middleware.js';

const prisma = new PrismaClient();

// Get user notifications with pagination and filtering
export const getUserNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { 
      page = 1, 
      limit = 20, 
      type, 
      isRead, 
      priority,
      category 
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    
    // Build filter object
    const where: any = { userId };
    
    if (type) where.type = type;
    if (isRead !== undefined) where.isRead = isRead === 'true';
    if (priority) where.priority = priority;
    if (category) where.category = category;

    // Get notifications with pagination
    const [notifications, totalCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: Number(limit),
        select: {
          id: true,
          type: true,
          title: true,
          message: true,
          data: true,
          isRead: true,
          actionUrl: true,
          priority: true,
          category: true,
          expiresAt: true,
          createdAt: true,
          updatedAt: true,
        }
      }),
      prisma.notification.count({ where })
    ]);

    // Filter out expired notifications
    const validNotifications = notifications.filter((notification: any) => 
      !notification.expiresAt || new Date(notification.expiresAt) > new Date()
    );

    res.json({
      notifications: validNotifications,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
        totalCount,
        hasMore: skip + validNotifications.length < totalCount
      }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// Get unread notification count
export const getUnreadNotificationCount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const count = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      }
    });

    res.json({ unreadCount: count });

  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
};

// Mark notification as read
export const markNotificationAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!id) {
      return res.status(400).json({ error: 'Notification ID is required' });
    }

    const notification = await prisma.notification.findFirst({
      where: { id, userId }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { 
        isRead: true,
        updatedAt: new Date()
      }
    });

    res.json({ 
      message: 'Notification marked as read',
      notification: updatedNotification
    });

  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await prisma.notification.updateMany({
      where: { 
        userId,
        isRead: false
      },
      data: { 
        isRead: true,
        updatedAt: new Date()
      }
    });

    res.json({ 
      message: 'All notifications marked as read',
      updatedCount: result.count
    });

  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
};

// Delete notification
export const deleteNotification = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!id) {
      return res.status(400).json({ error: 'Notification ID is required' });
    }

    const notification = await prisma.notification.findFirst({
      where: { id, userId }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await prisma.notification.delete({
      where: { id }
    });

    res.json({ message: 'Notification deleted successfully' });

  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
};

// Create notification (for testing/admin use)
export const createNotification = async (req: AuthRequest, res: Response) => {
  try {
    const {
      userId: targetUserId,
      type,
      title,
      message,
      data,
      actionUrl,
      priority = 'NORMAL',
      category,
      expiresAt
    } = req.body;

    // Use the provided userId or default to the authenticated user
    const userId = targetUserId || req.userId;

    if (!type || !title || !message) {
      return res.status(400).json({ 
        error: 'Type, title, and message are required' 
      });
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: data || null,
        actionUrl: actionUrl || null,
        priority,
        category: category || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      }
    });

    res.status(201).json({
      message: 'Notification created successfully',
      notification
    });

  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ error: 'Failed to create notification' });
  }
};

// Helper function to create system notifications
export const createSystemNotification = async (
  userId: string,
  type: string,
  title: string,
  message: string,
  data?: any,
  actionUrl?: string,
  priority: string = 'NORMAL'
) => {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: data || null,
        actionUrl: actionUrl || null,
        priority,
        category: 'system',
      }
    });
  } catch (error) {
    console.error('Error creating system notification:', error);
    throw error;
  }
};
