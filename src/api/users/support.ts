import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../../middlewares/auth.middleware.js';

const router = Router();
const prisma = new PrismaClient();

// Validation function for support ticket data
function validateSupportTicketData(data: any): string[] {
  const errors: string[] = [];
  
  if (!data.subject || typeof data.subject !== 'string' || data.subject.trim().length === 0) {
    errors.push('Subject is required');
  } else if (data.subject.length > 200) {
    errors.push('Subject must be less than 200 characters');
  }
  
  if (!data.message || typeof data.message !== 'string' || data.message.trim().length === 0) {
    errors.push('Message is required');
  } else if (data.message.length > 2000) {
    errors.push('Message must be less than 2000 characters');
  }
  
  if (data.type && typeof data.type === 'string') {
    const validTypes = ['general', 'bug', 'feature', 'complaint', 'compliment'];
    if (!validTypes.includes(data.type)) {
      errors.push('Invalid type. Must be one of: ' + validTypes.join(', '));
    }
  }
  
  if (data.priority && typeof data.priority === 'string') {
    const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
    if (!validPriorities.includes(data.priority)) {
      errors.push('Invalid priority. Must be one of: ' + validPriorities.join(', '));
    }
  }
  
  return errors;
}

// GET /api/users/support - Get all support tickets for the user
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const tickets = await prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });
    
    const total = await prisma.supportTicket.count({
      where: { userId }
    });
    
    res.json({
      tickets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch support tickets' });
  }
});

// GET /api/users/support/:id - Get a specific support ticket
router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!id) {
      return res.status(400).json({ error: 'Ticket ID is required' });
    }
    
    const ticket = await prisma.supportTicket.findFirst({
      where: {
        id: id,
        userId
      }
    });
    
    if (!ticket) {
      return res.status(404).json({ error: 'Support ticket not found' });
    }
    
    res.json(ticket);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch support ticket' });
  }
});

// POST /api/users/support - Create a new support ticket
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const validationErrors = validateSupportTicketData(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      });
    }
    
    const {
      subject,
      message,
      type = 'general',
      priority = 'MEDIUM'
    } = req.body;
    
    const ticket = await prisma.supportTicket.create({
      data: {
        userId,
        subject: subject.trim(),
        message: message.trim(),
        type,
        priority,
        status: 'OPEN'
      }
    });
    
    res.status(201).json(ticket);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to create support ticket' });
  }
});

// PUT /api/users/support/:id - Update a support ticket (user can only update message)
router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!id) {
      return res.status(400).json({ error: 'Ticket ID is required' });
    }
    
    // Check if ticket exists and belongs to user
    const existingTicket = await prisma.supportTicket.findFirst({
      where: {
        id: id,
        userId
      }
    });
    
    if (!existingTicket) {
      return res.status(404).json({ error: 'Support ticket not found' });
    }
    
    // Users can only update message
    const { message } = req.body;
    
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }
    if (message.length > 2000) {
      return res.status(400).json({ error: 'Message must be less than 2000 characters' });
    }
    
    const updatedTicket = await prisma.supportTicket.update({
      where: { id: id },
      data: { message: message.trim() }
    });
    
    res.json(updatedTicket);
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to update support ticket' });
  }
});

// DELETE /api/users/support/:id - Delete a support ticket (only if not resolved)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!id) {
      return res.status(400).json({ error: 'Ticket ID is required' });
    }
    
    // Check if ticket exists and belongs to user
    const existingTicket = await prisma.supportTicket.findFirst({
      where: {
        id: id,
        userId
      }
    });
    
    if (!existingTicket) {
      return res.status(404).json({ error: 'Support ticket not found' });
    }
    
    // Don't allow deletion of resolved tickets
    if (existingTicket.status === 'CLOSED') {
      return res.status(400).json({ error: 'Cannot delete closed tickets' });
    }
    
    await prisma.supportTicket.delete({
      where: { id: id }
    });
    
    res.json({ message: 'Support ticket deleted successfully' });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to delete support ticket' });
  }
});

// GET /api/users/support/stats - Get support ticket statistics
router.get('/stats/overview', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const stats = await prisma.supportTicket.groupBy({
      by: ['status'],
      where: { userId },
      _count: {
        status: true
      }
    });
    
    const totalTickets = await prisma.supportTicket.count({
      where: { userId }
    });
    
    const recentTickets = await prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        subject: true,
        status: true,
        priority: true,
        createdAt: true
      }
    });
    
    const statsFormatted = stats.reduce((acc, stat) => {
      acc[stat.status] = stat._count.status;
      return acc;
    }, {} as Record<string, number>);
    
    res.json({
      total: totalTickets,
      byStatus: statsFormatted,
      recent: recentTickets
    });
  } catch (error) {
    
    res.status(500).json({ error: 'Failed to fetch support statistics' });
  }
});

export default router;
