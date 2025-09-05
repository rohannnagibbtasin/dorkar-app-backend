import { Router } from 'express';
import authRoutes from './auth/auth.routes.js';
import productRoutes from './products/product.routes.js';
import categoryRoutes from './categories/category.routes.js';
import orderRoutes from './orders/order.routes.js';
import sellerRoutes from './sellers/seller.routes.js';
import reviewRoutes from './reviews/review.routes.js';
import bannerRoutes from './banners/banner.routes.js';
import userRoutes from './users/index.js';
import wishlistRoutes from './wishlist/index.js';
import shopRoutes from './shops/index.js';
import cartRoutes from './cart/index.js';
import notificationRoutes from './notifications/notification.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/sellers', sellerRoutes);
router.use('/reviews', reviewRoutes);
router.use('/banners', bannerRoutes);
router.use('/users', userRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/shops', shopRoutes);
router.use('/cart', cartRoutes);
router.use('/notifications', notificationRoutes);

export default router;
