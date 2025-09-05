import { Router } from 'express';
import { getShops, getShopById, getShopProducts } from './shop.controller.js';

const router = Router();

// Get all shops
router.get('/', getShops);

// Get shop by ID
router.get('/:id', getShopById);

// Get products for a specific shop
router.get('/:id/products', getShopProducts);

export default router;
