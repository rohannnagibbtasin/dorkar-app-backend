import type { Response } from 'express';
import type { AuthRequest } from '../../middlewares/auth.middleware.js';
import { PrismaClient } from '@prisma/client';
import { createSystemNotification } from '../notifications/notification.controller.js';

const prisma = new PrismaClient();

export const createOrder = async (req: AuthRequest, res: Response) => {
  const { items, paymentMethod, total } = req.body;
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order items are required' });
  }

  try {
    let calculatedTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        return res.status(404).json({ error: `Product with id ${item.productId} not found` });
      }
      calculatedTotal += product.price * item.quantity;
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price, // Store price at time of order
      });
    }

    // Use the provided total or calculated total
    const finalTotal = total || calculatedTotal;

    const order = await prisma.order.create({
      data: {
        userId,
        total: finalTotal,
        paymentMethod: paymentMethod || 'Cash on Delivery',
        status: 'PENDING', // Default status
        orderItems: {
          create: orderItems,
        },
        trackingEvents: {
          create: {
            status: 'PENDING',
            description: 'Order placed successfully',
            location: 'Online',
          },
        },
      },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        trackingEvents: true,
      },
    });

    console.log(`✅ Order created: ${order.id} for user ${userId} - Total: $${finalTotal}`);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create order. Please try again.' 
    });
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc', // Most recent orders first
      },
    });

    console.log(`📋 Found ${orders.length} orders for user ${userId}`);

    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch orders. Please try again.' 
    });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!id) {
    return res.status(400).json({ error: 'Order ID is required' });
  }

  try {
    const order = await prisma.order.findFirst({
      where: { id: id as string, userId },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                images: true,
                imageUrl: true,
              },
            },
          },
        },
        trackingEvents: {
          orderBy: {
            timestamp: 'asc',
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get user's default address for shipping info
    const userAddress = await prisma.userAddress.findFirst({
      where: { userId, isDefault: true },
    });

    // If no default address, get any address
    const shippingAddress = userAddress || await prisma.userAddress.findFirst({
      where: { userId },
    });

    // Format the response to match frontend expectations
    const formattedOrder = {
      ...order,
      items: order.orderItems.map(item => ({
        id: item.id,
        quantity: item.quantity,
        price: item.price || item.product.price, // Use stored price or current price
        product: {
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          images: item.product.images && item.product.images.length > 0 
            ? item.product.images 
            : item.product.imageUrl 
              ? [item.product.imageUrl] 
              : [],
        },
      })),
      shippingAddress: shippingAddress ? {
        street: `${shippingAddress.addressLine1}${shippingAddress.addressLine2 ? ', ' + shippingAddress.addressLine2 : ''}`,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zipCode: shippingAddress.postalCode,
        country: shippingAddress.country,
      } : {
        street: 'No address provided',
        city: '',
        state: '',
        zipCode: '',
        country: 'Bangladesh',
      },
      totalAmount: order.total,
      // Use real tracking data from database if available, otherwise generate fallback
      tracking: order.trackingEvents.length > 0 
        ? order.trackingEvents.map(event => ({
            id: event.id,
            status: event.status.toLowerCase(),
            timestamp: event.timestamp.toISOString(),
            description: event.description,
            location: event.location,
          }))
        : generateTrackingData(order.status, order.createdAt, order.updatedAt),
    };

    console.log(`📋 Found order ${id} for user ${userId}`);

    res.status(200).json(formattedOrder);
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
};

// Helper function to generate tracking data based on order status
const generateTrackingData = (status: string, createdAt: Date, updatedAt: Date) => {
  const statusLower = status.toLowerCase();
  
  // Base tracking - order placed
  const tracking = [
    {
      id: '1',
      status: 'pending',
      timestamp: createdAt.toISOString(),
      description: 'Order placed successfully',
      location: 'Online',
    },
  ];

  // Add processing step if status progressed beyond pending
  if (['processing', 'out_for_delivery', 'shipped', 'delivered', 'completed'].includes(statusLower)) {
    const processingTime = new Date(createdAt.getTime() + (2 * 60 * 60 * 1000)); // 2 hours after creation
    tracking.push({
      id: '2',
      status: 'processing',
      timestamp: processingTime.toISOString(),
      description: 'Order is being processed',
      location: 'Warehouse',
    });
  }

  // Add out for delivery step if applicable
  if (['out_for_delivery', 'shipped', 'delivered', 'completed'].includes(statusLower)) {
    const outForDeliveryTime = new Date(createdAt.getTime() + (18 * 60 * 60 * 1000)); // 18 hours after creation
    tracking.push({
      id: '3',
      status: 'out_for_delivery',
      timestamp: outForDeliveryTime.toISOString(),
      description: 'Order is out for delivery',
      location: 'Delivery Van',
    });
  }

  // Add shipped step if applicable
  if (['shipped', 'delivered', 'completed'].includes(statusLower)) {
    const shippedTime = new Date(createdAt.getTime() + (24 * 60 * 60 * 1000)); // 1 day after creation
    tracking.push({
      id: '4',
      status: 'shipped',
      timestamp: shippedTime.toISOString(),
      description: 'Order has been shipped',
      location: 'Distribution Center',
    });
  }

  // Add delivered step if applicable
  if (['delivered', 'completed'].includes(statusLower)) {
    const deliveredTime = new Date(createdAt.getTime() + (3 * 24 * 60 * 60 * 1000)); // 3 days after creation
    tracking.push({
      id: '5',
      status: 'delivered',
      timestamp: deliveredTime.toISOString(),
      description: 'Order delivered successfully',
      location: 'Customer Address',
    });
  }

  // Handle cancelled orders
  if (statusLower === 'cancelled') {
    return [
      {
        id: '1',
        status: 'pending',
        timestamp: createdAt.toISOString(),
        description: 'Order placed successfully',
        location: 'Online',
      },
      {
        id: '2',
        status: 'cancelled',
        timestamp: updatedAt.toISOString(),
        description: 'Order has been cancelled',
        location: 'System',
      },
    ];
  }

  return tracking;
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!id || !status) {
    return res.status(400).json({ error: 'Order ID and status are required' });
  }

  const validStatuses = ['PENDING', 'PROCESSING', 'OUT_FOR_DELIVERY', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED'];
  if (!validStatuses.includes(status.toUpperCase())) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const order = await prisma.order.findFirst({
      where: { id: id as string, userId },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get status description and location
    const getStatusInfo = (status: string) => {
      const statusLower = status.toLowerCase();
      switch (statusLower) {
        case 'pending':
          return { description: 'Order placed successfully', location: 'Online' };
        case 'processing':
          return { description: 'Order is being processed', location: 'Warehouse' };
        case 'out_for_delivery':
          return { description: 'Order is out for delivery', location: 'Delivery Van' };
        case 'shipped':
          return { description: 'Order has been shipped', location: 'Distribution Center' };
        case 'delivered':
          return { description: 'Order delivered successfully', location: 'Customer Address' };
        case 'completed':
          return { description: 'Order completed successfully', location: 'Customer Address' };
        case 'cancelled':
          return { description: 'Order has been cancelled', location: 'System' };
        default:
          return { description: `Order status updated to ${status}`, location: 'System' };
      }
    };

    const statusInfo = getStatusInfo(status);

    // Update order status and create tracking entry in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update order status
      const updatedOrder = await tx.order.update({
        where: { id: id as string },
        data: { 
          status: status.toUpperCase(),
          updatedAt: new Date(),
        },
      });

      // Create tracking entry
      await tx.orderTracking.create({
        data: {
          orderId: id as string,
          status: status.toUpperCase(),
          description: statusInfo.description,
          location: statusInfo.location,
        },
      });

      // Return updated order with tracking
      return await tx.order.findFirst({
        where: { id: id as string },
        include: {
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  images: true,
                },
              },
            },
          },
          trackingEvents: {
            orderBy: {
              timestamp: 'asc',
            },
          },
        },
      });
    });

    // Create notification for the user about the status change
    try {
      const getNotificationInfo = (status: string) => {
        const statusUpper = status.toUpperCase();
        switch (statusUpper) {
          case 'PROCESSING':
            return { 
              title: 'Order Processing', 
              message: `Your order #${id.slice(-6)} is now being processed`,
              priority: 'NORMAL'
            };
          case 'OUT_FOR_DELIVERY':
            return { 
              title: 'Out for Delivery', 
              message: `Your order #${id.slice(-6)} is out for delivery`,
              priority: 'HIGH'
            };
          case 'SHIPPED':
            return { 
              title: 'Order Shipped', 
              message: `Your order #${id.slice(-6)} has been shipped`,
              priority: 'HIGH'
            };
          case 'DELIVERED':
            return { 
              title: 'Order Delivered', 
              message: `Your order #${id.slice(-6)} has been delivered successfully`,
              priority: 'HIGH'
            };
          case 'CANCELLED':
            return { 
              title: 'Order Cancelled', 
              message: `Your order #${id.slice(-6)} has been cancelled`,
              priority: 'HIGH'
            };
          default:
            return { 
              title: 'Order Update', 
              message: `Your order #${id.slice(-6)} status has been updated`,
              priority: 'NORMAL'
            };
        }
      };

      const notificationInfo = getNotificationInfo(status);
      
      await createSystemNotification(
        userId,
        'order',
        notificationInfo.title,
        notificationInfo.message,
        { orderId: id },
        `/order/${id}`,
        notificationInfo.priority
      );
    } catch (notificationError) {
      console.error('Error creating notification:', notificationError);
      // Don't fail the request if notification creation fails
    }

    console.log(`📋 Order ${id} status updated to ${status} for user ${userId} - Real tracking entry created`);

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: result
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};
