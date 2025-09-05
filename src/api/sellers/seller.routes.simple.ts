import express from 'express';
import {
  registerSeller,
  loginSeller,
  getCategories,
  testSeller
} from './seller.controller.simple';

const router = express.Router();

// Test route
router.get('/test', testSeller);

// Public routes
router.post('/register', registerSeller);
router.post('/login', loginSeller);
router.get('/categories', getCategories);

export default router;
