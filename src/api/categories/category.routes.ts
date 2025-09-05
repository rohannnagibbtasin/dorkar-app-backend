import { Router } from 'express';
import { getCategories, createCategory, getCategoryById, getCategoryProducts } from './category.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.get('/:id/products', getCategoryProducts);
router.post('/', authMiddleware, createCategory);

export default router;
