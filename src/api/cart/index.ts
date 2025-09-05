import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../../middlewares/auth.middleware.js';

const router = Router();

// Get user's cart
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    // For now, return empty cart since we're using client-side storage
    // In a real app, you'd fetch from database
    res.json({
      success: true,
      data: {
        items: [],
        total: 0,
        count: 0
      }
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cart'
    });
  }
});

// Add item to cart
router.post('/add', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // For now, just return success since we're using client-side storage
    // In a real app, you'd save to database
    console.log(`User ${userId} added product ${productId} (qty: ${quantity}) to cart`);

    res.json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        productId,
        quantity
      }
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart'
    });
  }
});

// Update cart item quantity
router.put('/update/:productId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required'
      });
    }

    // For now, just return success since we're using client-side storage
    console.log(`User ${userId} updated product ${productId} quantity to ${quantity}`);

    res.json({
      success: true,
      message: 'Cart item updated successfully',
      data: {
        productId,
        quantity
      }
    });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update cart item'
    });
  }
});

// Remove item from cart
router.delete('/remove/:productId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { productId } = req.params;

    // For now, just return success since we're using client-side storage
    console.log(`User ${userId} removed product ${productId} from cart`);

    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: {
        productId
      }
    });
  } catch (error) {
    console.error('Error removing cart item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove cart item'
    });
  }
});

// Clear entire cart
router.delete('/clear', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    // For now, just return success since we're using client-side storage
    console.log(`User ${userId} cleared their cart`);

    res.json({
      success: true,
      message: 'Cart cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cart'
    });
  }
});

export default router;
