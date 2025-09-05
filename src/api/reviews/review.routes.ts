import express from 'express';
import { 
  createOrUpdateReview, 
  getProductReviews, 
  getUserProductReview, 
  deleteReview, 
  getUserReviews 
} from './review.controller.js';
import { authenticateToken } from '../../middlewares/auth.middleware.js';

const router = express.Router();

// Public routes
router.get('/product/:productId', getProductReviews); // Get all reviews for a product

// Protected routes (require authentication)
router.post('/', authenticateToken, createOrUpdateReview); // Create or update a review
router.get('/my-reviews', authenticateToken, getUserReviews); // Get user's reviews
router.get('/product/:productId/my-review', authenticateToken, getUserProductReview); // Get user's review for a specific product
router.delete('/product/:productId', authenticateToken, deleteReview); // Delete user's review

export default router;
