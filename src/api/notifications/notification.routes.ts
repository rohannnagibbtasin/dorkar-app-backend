import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getUnreadNotificationCount,
  createNotification
} from './notification.controller.js';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get user notifications with pagination
router.get('/', getUserNotifications);

// Get unread notification count
router.get('/unread-count', getUnreadNotificationCount);

// Mark notification as read
router.put('/:id/read', markNotificationAsRead);

// Mark all notifications as read
router.put('/mark-all-read', markAllNotificationsAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

// Create notification (for testing/admin use)
router.post('/', createNotification);

export default router;
