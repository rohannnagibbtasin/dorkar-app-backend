import express from 'express';
import {
  registerSeller,
  loginSeller,
  createShop,
  getSellerShops,
  addProductToShop,
  getSellerProducts
} from './seller.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerSeller);
router.post('/login', loginSeller);

// Protected routes (require authentication)
router.use(authMiddleware);
router.post('/shops', createShop);
router.get('/shops', getSellerShops);
router.post('/shops/:shopId/products', addProductToShop);
router.get('/products', getSellerProducts);

export default router;
