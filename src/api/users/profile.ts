import express from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { authMiddleware, AuthRequest } from '../../middlewares/auth.middleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation helpers
const validateProfileData = (data: any) => {
  const errors: string[] = [];
  
  if (!data.name || data.name.trim().length === 0) {
    errors.push('Name is required');
  }
  
  if (!data.email || data.email.trim().length === 0) {
    errors.push('Email is required');
  }
  
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Valid email address is required');
  }
  
  if (data.phone && data.phone.trim() && !/^(\+?\d{1,4}[-.\s]?)?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/.test(data.phone.replace(/\s|-/g, ''))) {
    errors.push('Valid phone number is required');
  }
  
  if (data.dateOfBirth && new Date(data.dateOfBirth) > new Date()) {
    errors.push('Date of birth cannot be in the future');
  }
  
  if (data.gender && !['male', 'female', 'other', 'prefer_not_to_say', 'Male', 'Female', 'Other'].includes(data.gender)) {
    errors.push('Valid gender is required');
  }
  
  return errors;
};

const validatePasswordData = (data: any) => {
  const errors: string[] = [];
  
  if (!data.currentPassword) {
    errors.push('Current password is required');
  }
  
  if (!data.newPassword) {
    errors.push('New password is required');
  }
  
  if (data.newPassword && data.newPassword.length < 6) {
    errors.push('New password must be at least 6 characters');
  }
  
  if (data.newPassword !== data.confirmPassword) {
    errors.push('New password and confirmation do not match');
  }
  
  return errors;
};

// GET /api/users/profile - Get user profile
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        phone: true,
        dateOfBirth: true,
        gender: true,
        role: true,
        createdAt: true,
        updatedAt: true
        // Don't include password
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const profileData = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    // Validate input
    const validationErrors = validateProfileData(profileData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    // Check if email is already taken by another user
    if (profileData.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email: profileData.email.trim(),
          id: { not: userId }
        }
      });
      
      if (existingUser) {
        return res.status(400).json({ error: 'Email is already taken' });
      }
    }
    
    // Check if phone is already taken by another user (if provided)
    if (profileData.phone) {
      const existingUser = await prisma.user.findFirst({
        where: {
          phone: profileData.phone.trim(),
          id: { not: userId }
        }
      });
      
      if (existingUser) {
        return res.status(400).json({ error: 'Phone number is already taken' });
      }
    }
    
    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        email: profileData.email.trim(),
        name: profileData.name.trim(),
        phone: profileData.phone?.trim() || null,
        dateOfBirth: profileData.dateOfBirth ? new Date(profileData.dateOfBirth) : null,
        gender: profileData.gender || null,
        profilePhoto: profileData.profilePhoto || null
      },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        phone: true,
        dateOfBirth: true,
        gender: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

// PUT /api/users/change-password - Change user password
router.put('/change-password', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const passwordData = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    // Validate input
    const validationErrors = validatePasswordData(passwordData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    // Get current user with password
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(passwordData.currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    
    // Hash new password
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(passwordData.newPassword, saltRounds);
    
    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// POST /api/users/upload-photo - Upload profile photo (placeholder for now)
router.post('/upload-photo', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const { photoUrl } = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!photoUrl) {
      return res.status(400).json({ error: 'Photo URL is required' });
    }
    
    // Update user profile photo
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { profilePhoto: photoUrl },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        phone: true,
        dateOfBirth: true,
        gender: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to upload profile photo' });
  }
});

export default router;
