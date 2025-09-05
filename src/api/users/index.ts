import { Router } from 'express';
import addressesRouter from './addresses.js';
import profileRouter from './profile.js';
import settingsRouter from './settings.js';
import supportRouter from './support.js';

const router = Router();

// Register all user-related routes
router.use('/addresses', addressesRouter);
router.use('/profile', profileRouter);
router.use('/settings', settingsRouter);
router.use('/support', supportRouter);

export default router;
