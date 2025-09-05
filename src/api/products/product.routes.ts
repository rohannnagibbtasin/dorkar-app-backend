import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  getRecommendedProducts,
} from './product.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/search', searchProducts);
router.post('/', authMiddleware, createProduct);
router.get('/:id', getProductById);
router.get('/:id/recommended', getRecommendedProducts); // Add recommended products route
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

export default router;
