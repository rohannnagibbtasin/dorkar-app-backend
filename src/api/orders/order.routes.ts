import { Router } from 'express';
import { createOrder, getOrderById, getUserOrders, updateOrderStatus } from './order.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/', authMiddleware, createOrder);
router.get('/', authMiddleware, getUserOrders); // Get all orders for the user
router.get('/:id', authMiddleware, getOrderById);
router.put('/:id/status', authMiddleware, updateOrderStatus); // Update order status

export default router;
