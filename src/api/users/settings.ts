import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../../middlewares/auth.middleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation helper
const validateSettingsData = (data: any) => {
  const errors: string[] = [];
  
  if (data.language && !['en', 'bn'].includes(data.language)) {
    errors.push('Valid language is required (en, bn)');
  }
  
  if (data.theme && !['light', 'dark'].includes(data.theme)) {
    errors.push('Valid theme is required (light, dark)');
  }
  
  if (data.currency && !['BDT', 'USD', 'EUR', 'GBP'].includes(data.currency)) {
    errors.push('Valid currency is required (BDT, USD, EUR, GBP)');
  }
  
  return errors;
};

// GET /api/users/settings - Get user settings
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    let settings = await prisma.userSettings.findUnique({
      where: { userId }
    });
    
    // If settings don't exist, create default settings
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId,
          language: 'en',
          theme: 'light',
          currency: 'BDT',
          notifications: true,
          emailNotifications: false,
          pushNotifications: true,
          orderUpdates: true,
          promotionalEmails: false,
          biometricAuth: false,
          autoBackup: true
        }
      });
    }
    
    res.json(settings);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch user settings' });
  }
});

// PUT /api/users/settings - Update user settings
router.put('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const settingsData = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    // Validate input
    const validationErrors = validateSettingsData(settingsData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    // Check if settings exist
    const existingSettings = await prisma.userSettings.findUnique({
      where: { userId }
    });
    
    let updatedSettings;
    
    if (existingSettings) {
      // Update existing settings
      updatedSettings = await prisma.userSettings.update({
        where: { userId },
        data: {
          language: settingsData.language || existingSettings.language,
          theme: settingsData.theme || existingSettings.theme,
          currency: settingsData.currency || existingSettings.currency,
          notifications: settingsData.notifications !== undefined ? settingsData.notifications : existingSettings.notifications,
          emailNotifications: settingsData.emailNotifications !== undefined ? settingsData.emailNotifications : existingSettings.emailNotifications,
          pushNotifications: settingsData.pushNotifications !== undefined ? settingsData.pushNotifications : existingSettings.pushNotifications,
          orderUpdates: settingsData.orderUpdates !== undefined ? settingsData.orderUpdates : existingSettings.orderUpdates,
          promotionalEmails: settingsData.promotionalEmails !== undefined ? settingsData.promotionalEmails : existingSettings.promotionalEmails,
          biometricAuth: settingsData.biometricAuth !== undefined ? settingsData.biometricAuth : existingSettings.biometricAuth,
          autoBackup: settingsData.autoBackup !== undefined ? settingsData.autoBackup : existingSettings.autoBackup
        }
      });
    } else {
      // Create new settings with provided data and defaults
      updatedSettings = await prisma.userSettings.create({
        data: {
          userId,
          language: settingsData.language || 'en',
          theme: settingsData.theme || 'light',
          currency: settingsData.currency || 'BDT',
          notifications: settingsData.notifications !== undefined ? settingsData.notifications : true,
          emailNotifications: settingsData.emailNotifications !== undefined ? settingsData.emailNotifications : false,
          pushNotifications: settingsData.pushNotifications !== undefined ? settingsData.pushNotifications : true,
          orderUpdates: settingsData.orderUpdates !== undefined ? settingsData.orderUpdates : true,
          promotionalEmails: settingsData.promotionalEmails !== undefined ? settingsData.promotionalEmails : false,
          biometricAuth: settingsData.biometricAuth !== undefined ? settingsData.biometricAuth : false,
          autoBackup: settingsData.autoBackup !== undefined ? settingsData.autoBackup : true
        }
      });
    }
    
    res.json(updatedSettings);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to update user settings' });
  }
});

// PUT /api/users/settings/:key - Update a specific setting
router.put('/:key', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const { key } = req.params;
    const { value } = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!key) {
      return res.status(400).json({ error: 'Setting key is required' });
    }
    
    // Valid setting keys
    const validKeys = [
      'language', 'theme', 'currency', 'notifications', 'emailNotifications',
      'pushNotifications', 'orderUpdates', 'promotionalEmails', 'biometricAuth', 'autoBackup'
    ];
    
    if (!validKeys.includes(key)) {
      return res.status(400).json({ error: 'Invalid setting key' });
    }
    
    // Validate specific setting values
    const settingsData: Record<string, any> = {};
    settingsData[key] = value;
    const validationErrors = validateSettingsData(settingsData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    // Check if settings exist
    let existingSettings = await prisma.userSettings.findUnique({
      where: { userId }
    });
    
    if (!existingSettings) {
      // Create default settings first
      existingSettings = await prisma.userSettings.create({
        data: {
          userId,
          language: 'en',
          theme: 'light',
          currency: 'BDT',
          notifications: true,
          emailNotifications: false,
          pushNotifications: true,
          orderUpdates: true,
          promotionalEmails: false,
          biometricAuth: false,
          autoBackup: true
        }
      });
    }
    
    // Update the specific setting
    const updateData: Record<string, any> = {};
    updateData[key] = value;
    
    const updatedSettings = await prisma.userSettings.update({
      where: { userId },
      data: updateData
    });
    
    res.json(updatedSettings);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// DELETE /api/users/settings/cache - Clear user cache (placeholder)
router.delete('/cache', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    // This is a placeholder for cache clearing logic
    // In a real implementation, you would clear cached data for the user
    // Clear any cache for this user
    // Cache clearing logic here
    
    res.json({ message: 'Cache cleared successfully' });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to clear cache' });
  }
});

export default router;
