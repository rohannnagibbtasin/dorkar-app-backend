import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../../middlewares/auth.middleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation helper
const validateAddress = (data: any) => {
  const errors: string[] = [];
  
  if (!data.type || !['home', 'work', 'other'].includes(data.type)) {
    errors.push('Valid address type is required (home, work, other)');
  }
  
  if (!data.name || data.name.trim().length === 0) {
    errors.push('Recipient name is required');
  }
  
  if (!data.phone || data.phone.trim().length === 0) {
    errors.push('Contact phone is required');
  }
  
  if (!data.addressLine1 || data.addressLine1.trim().length === 0) {
    errors.push('Address line 1 is required');
  }
  
  if (!data.city || data.city.trim().length === 0) {
    errors.push('City is required');
  }
  
  if (!data.state || data.state.trim().length === 0) {
    errors.push('State/Division is required');
  }
  
  if (!data.postalCode || data.postalCode.trim().length === 0) {
    errors.push('Postal code is required');
  }
  
  return errors;
};

// GET /api/users/addresses - Get all addresses for the authenticated user
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const addresses = await prisma.userAddress.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' }, // Default address first
        { createdAt: 'desc' }   // Then by creation date
      ]
    });
    
    res.json(addresses);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

// POST /api/users/addresses - Create a new address
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const addressData = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    // Validate input
    const validationErrors = validateAddress(addressData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    // If this is set as default, unset all other default addresses
    if (addressData.isDefault) {
      await prisma.userAddress.updateMany({
        where: { 
          userId,
          isDefault: true 
        },
        data: { isDefault: false }
      });
    }
    
    // Create the new address
    const newAddress = await prisma.userAddress.create({
      data: {
        userId,
        type: addressData.type,
        name: addressData.name.trim(),
        phone: addressData.phone.trim(),
        addressLine1: addressData.addressLine1.trim(),
        addressLine2: addressData.addressLine2?.trim() || null,
        city: addressData.city.trim(),
        state: addressData.state.trim(),
        postalCode: addressData.postalCode.trim(),
        country: addressData.country || 'Bangladesh',
        isDefault: addressData.isDefault || false
      }
    });
    
    res.status(201).json(newAddress);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to create address' });
  }
});

// PUT /api/users/addresses/:id - Update an existing address
router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const addressId = req.params.id;
    const addressData = req.body;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!addressId) {
      return res.status(400).json({ error: 'Address ID is required' });
    }
    
    // Validate input
    const validationErrors = validateAddress(addressData);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    // Check if address exists and belongs to user
    const existingAddress = await prisma.userAddress.findFirst({
      where: { 
        id: addressId,
        userId 
      }
    });
    
    if (!existingAddress) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    // If this is set as default, unset all other default addresses
    if (addressData.isDefault && !existingAddress.isDefault) {
      await prisma.userAddress.updateMany({
        where: { 
          userId,
          isDefault: true 
        },
        data: { isDefault: false }
      });
    }
    
    // Update the address
    const updatedAddress = await prisma.userAddress.update({
      where: { id: addressId },
      data: {
        type: addressData.type,
        name: addressData.name.trim(),
        phone: addressData.phone.trim(),
        addressLine1: addressData.addressLine1.trim(),
        addressLine2: addressData.addressLine2?.trim() || null,
        city: addressData.city.trim(),
        state: addressData.state.trim(),
        postalCode: addressData.postalCode.trim(),
        country: addressData.country || 'Bangladesh',
        isDefault: addressData.isDefault || false
      }
    });
    
    res.json(updatedAddress);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to update address' });
  }
});

// DELETE /api/users/addresses/:id - Delete an address
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const addressId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!addressId) {
      return res.status(400).json({ error: 'Address ID is required' });
    }
    
    // Check if address exists and belongs to user
    const existingAddress = await prisma.userAddress.findFirst({
      where: { 
        id: addressId,
        userId 
      }
    });
    
    if (!existingAddress) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    // Delete the address
    await prisma.userAddress.delete({
      where: { id: addressId }
    });
    
    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

// PATCH /api/users/addresses/:id/default - Set an address as default
router.patch('/:id/default', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const addressId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!addressId) {
      return res.status(400).json({ error: 'Address ID is required' });
    }
    
    // Check if address exists and belongs to user
    const existingAddress = await prisma.userAddress.findFirst({
      where: { 
        id: addressId,
        userId 
      }
    });
    
    if (!existingAddress) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    // Unset all default addresses for this user
    await prisma.userAddress.updateMany({
      where: { 
        userId,
        isDefault: true 
      },
      data: { isDefault: false }
    });
    
    // Set this address as default
    const updatedAddress = await prisma.userAddress.update({
      where: { id: addressId },
      data: { isDefault: true }
    });
    
    res.json(updatedAddress);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to set default address' });
  }
});

export default router;
