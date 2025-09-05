import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.shop.deleteMany();
  await prisma.category.deleteMany();
  await prisma.seller.deleteMany();
  await prisma.user.deleteMany();

  // Create Categories
  console.log('Creating categories...');
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Electronics',
        nameLocal: 'ইলেকট্রনিক্স',
        icon: '📱',
        description: 'Smartphones, laptops, and electronic devices'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Fashion',
        nameLocal: 'ফ্যাশন',
        icon: '👗',
        description: 'Clothing, shoes, and accessories'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Home & Garden',
        nameLocal: 'বাড়ি ও বাগান',
        icon: '🏠',
        description: 'Home decor, furniture, and garden supplies'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Books',
        nameLocal: 'বই',
        icon: '📚',
        description: 'Fiction, non-fiction, and educational books'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Sports',
        nameLocal: 'খেলাধুলা',
        icon: '⚽',
        description: 'Sports equipment and fitness gear'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Health & Beauty',
        nameLocal: 'স্বাস্থ্য ও সৌন্দর্য',
        icon: '💄',
        description: 'Skincare, makeup, and health products'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Food & Beverages',
        nameLocal: 'খাদ্য ও পানীয়',
        icon: '🍕',
        description: 'Food items, snacks, and beverages'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Toys & Games',
        nameLocal: 'খেলনা ও গেমস',
        icon: '🧸',
        description: 'Toys, board games, and entertainment'
      }
    })
  ]);

  // Create Sellers
  console.log('Creating sellers...');
  const sellers = await Promise.all([
    prisma.seller.create({
      data: {
        email: 'john.seller@example.com',
        name: 'John Electronics',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'sarah.fashion@example.com',
        name: 'Sarah Fashion Hub',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'mike.home@example.com',
        name: 'Mike Home Store',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'lisa.books@example.com',
        name: 'Lisa Bookstore',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'david.sports@example.com',
        name: 'David Sports Gear',
        password: await bcrypt.hash('password123', 10)
      }
    })
  ]);

  // Create Shops
  console.log('Creating shops...');
  const shops = await Promise.all([
    prisma.shop.create({
      data: {
        name: 'TechZone Electronics',
        description: 'Your one-stop shop for all electronic devices',
        logo: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=200&h=200&fit=crop&crop=center',
        address: '123 Tech Street, Digital City, DC 12345',
        phone: '+1-555-TECH-ZONE',
        categoryId: categories[0].id, // Electronics
        sellerId: sellers[0].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Fashion Forward',
        description: 'Latest trends in fashion and accessories',
        logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop&crop=center',
        address: '456 Fashion Ave, Style District, SD 23456',
        phone: '+1-555-FASHION-1',
        categoryId: categories[1].id, // Fashion
        sellerId: sellers[1].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Cozy Home Decor',
        description: 'Beautiful items to make your house a home',
        logo: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop&crop=center',
        address: '789 Home Way, Comfort Town, CT 34567',
        phone: '+1-555-COZY-HOME',
        categoryId: categories[2].id, // Home & Garden
        sellerId: sellers[2].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Page Turner Books',
        description: 'Discover your next favorite book',
        logo: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=200&h=200&fit=crop&crop=center',
        address: '101 Literary Lane, Bookworm Borough, BB 45678',
        phone: '+1-555-PAGE-TURN',
        categoryId: categories[3].id, // Books
        sellerId: sellers[3].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Active Life Sports',
        description: 'Equipment for an active lifestyle',
        logo: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop&crop=center',
        address: '202 Athletic Ave, Fitness Plaza, FP 56789',
        phone: '+1-555-ACTIVE-LIFE',
        categoryId: categories[4].id, // Sports
        sellerId: sellers[4].id
      }
    })
  ]);

  // Create Products
  console.log('Creating products...');
  
  // Electronics Products
  const electronicsProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'iPhone 15 Pro',
        description: 'Latest iPhone with advanced camera system and A17 Pro chip',
        price: 999.99,
        imageUrl: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Samsung Galaxy S24',
        description: 'Flagship Android phone with exceptional display and performance',
        price: 849.99,
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'MacBook Pro 14"',
        description: 'Professional laptop with M3 chip for demanding workflows',
        price: 1999.99,
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'AirPods Pro',
        description: 'Wireless earbuds with active noise cancellation',
        price: 249.99,
        imageUrl: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    })
  ]);

  // Fashion Products
  const fashionProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Designer Dress',
        description: 'Elegant evening dress perfect for special occasions',
        price: 129.99,
        imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Leather Jacket',
        description: 'Genuine leather jacket with modern styling',
        price: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Running Shoes',
        description: 'Comfortable athletic shoes for daily wear and exercise',
        price: 89.99,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Designer Handbag',
        description: 'Luxury handbag made from premium materials',
        price: 299.99,
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    })
  ]);

  // Home & Garden Products
  const homeProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Modern Coffee Table',
        description: 'Sleek coffee table perfect for modern living rooms',
        price: 299.99,
        imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500',
        categoryId: categories[2].id,
        shopId: shops[2].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Indoor Plant Set',
        description: 'Collection of easy-care indoor plants for fresh air',
        price: 79.99,
        imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500',
        categoryId: categories[2].id,
        shopId: shops[2].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Decorative Wall Art',
        description: 'Beautiful abstract wall art to enhance your space',
        price: 149.99,
        imageUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500',
        categoryId: categories[2].id,
        shopId: shops[2].id
      }
    })
  ]);

  // Books
  const bookProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'The Great Gatsby',
        description: 'Classic American novel by F. Scott Fitzgerald',
        price: 12.99,
        imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500',
        categoryId: categories[3].id,
        shopId: shops[3].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Programming Fundamentals',
        description: 'Complete guide to programming for beginners',
        price: 49.99,
        imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500',
        categoryId: categories[3].id,
        shopId: shops[3].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Cookbook Collection',
        description: 'Essential recipes from around the world',
        price: 29.99,
        imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500',
        categoryId: categories[3].id,
        shopId: shops[3].id
      }
    })
  ]);

  // Sports Products
  const sportsProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Yoga Mat',
        description: 'Premium non-slip yoga mat for all fitness levels',
        price: 39.99,
        imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500',
        categoryId: categories[4].id,
        shopId: shops[4].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Dumbbells Set',
        description: 'Adjustable dumbbells for home workouts',
        price: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
        categoryId: categories[4].id,
        shopId: shops[4].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Basketball',
        description: 'Official size basketball for indoor and outdoor play',
        price: 29.99,
        imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500',
        categoryId: categories[4].id,
        shopId: shops[4].id
      }
    })
  ]);

  // Create Users (Customers)
  console.log('Creating users...');
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'customer1@example.com',
        name: 'Alice Johnson',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.user.create({
      data: {
        email: 'customer2@example.com',
        name: 'Bob Smith',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.user.create({
      data: {
        email: 'customer3@example.com',
        name: 'Carol Davis',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.user.create({
      data: {
        email: 'customer4@example.com',
        name: 'David Wilson',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.user.create({
      data: {
        email: 'customer5@example.com',
        name: 'Eva Brown',
        password: await bcrypt.hash('password123', 10)
      }
    })
  ]);

  // Create Orders
  console.log('Creating orders...');
  const orders = await Promise.all([
    prisma.order.create({
      data: {
        userId: users[0].id,
        total: 1249.98,
        status: 'COMPLETED',
        paymentMethod: 'Credit Card'
      }
    }),
    prisma.order.create({
      data: {
        userId: users[1].id,
        total: 419.98,
        status: 'COMPLETED',
        paymentMethod: 'PayPal'
      }
    }),
    prisma.order.create({
      data: {
        userId: users[2].id,
        total: 89.99,
        status: 'PENDING',
        paymentMethod: 'Credit Card'
      }
    }),
    prisma.order.create({
      data: {
        userId: users[3].id,
        total: 599.98,
        status: 'COMPLETED',
        paymentMethod: 'Debit Card'
      }
    })
  ]);

  // Create Order Items
  console.log('Creating order items...');
  await Promise.all([
    // Order 1 items
    prisma.orderItem.create({
      data: {
        orderId: orders[0].id,
        productId: electronicsProducts[0].id, // iPhone 15 Pro
        quantity: 1
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[0].id,
        productId: electronicsProducts[3].id, // AirPods Pro
        quantity: 1
      }
    }),
    
    // Order 2 items
    prisma.orderItem.create({
      data: {
        orderId: orders[1].id,
        productId: fashionProducts[0].id, // Designer Dress
        quantity: 1
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[1].id,
        productId: homeProducts[1].id, // Indoor Plant Set
        quantity: 1
      }
    }),
    
    // Order 3 items
    prisma.orderItem.create({
      data: {
        orderId: orders[2].id,
        productId: fashionProducts[2].id, // Running Shoes
        quantity: 1
      }
    }),
    
    // Order 4 items
    prisma.orderItem.create({
      data: {
        orderId: orders[3].id,
        productId: homeProducts[0].id, // Modern Coffee Table
        quantity: 1
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[3].id,
        productId: homeProducts[0].id, // Modern Coffee Table (second one)
        quantity: 1
      }
    })
  ]);

  // Create Reviews (only for completed orders)
  console.log('Creating reviews...');
  await Promise.all([
    // Reviews for iPhone 15 Pro
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Amazing phone! The camera quality is outstanding and the performance is incredibly smooth.',
        userId: users[0].id,
        productId: electronicsProducts[0].id
      }
    }),
    
    // Reviews for AirPods Pro
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Great noise cancellation, but could be more comfortable for long use.',
        userId: users[0].id,
        productId: electronicsProducts[3].id
      }
    }),
    
    // Reviews for Designer Dress
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Perfect fit and beautiful design. Got so many compliments!',
        userId: users[1].id,
        productId: fashionProducts[0].id
      }
    }),
    
    // Reviews for Indoor Plant Set
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Plants arrived healthy and are thriving. Great for beginners.',
        userId: users[1].id,
        productId: homeProducts[1].id
      }
    }),
    
    // Reviews for Modern Coffee Table
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Excellent quality and perfect for my living room. Assembly was easy.',
        userId: users[3].id,
        productId: homeProducts[0].id
      }
    }),
    
    // Additional reviews from other users
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Good value for money. Fast shipping too.',
        userId: users[4].id,
        productId: electronicsProducts[1].id // Samsung Galaxy S24
      }
    }),
    
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Love this jacket! Great quality leather and stylish design.',
        userId: users[2].id,
        productId: fashionProducts[1].id // Leather Jacket
      }
    }),
    
    prisma.review.create({
      data: {
        rating: 3,
        comment: 'Decent book but expected more depth in the content.',
        userId: users[4].id,
        productId: bookProducts[0].id // The Great Gatsby
      }
    })
  ]);

  // Create sample notifications
  console.log('Creating sample notifications...');
  await Promise.all([
    // Order status notifications
    prisma.notification.create({
      data: {
        userId: users[0].id,
        type: 'order',
        title: 'Order Shipped',
        message: `Your order #${orders[0].id.slice(-6)} has been shipped and is on its way!`,
        data: { orderId: orders[0].id },
        actionUrl: `/order/${orders[0].id}`,
        priority: 'HIGH',
        category: 'order',
        isRead: false,
      }
    }),
    
    prisma.notification.create({
      data: {
        userId: users[0].id,
        type: 'order',
        title: 'Order Delivered',
        message: `Your order #${orders[1].id.slice(-6)} has been delivered successfully!`,
        data: { orderId: orders[1].id },
        actionUrl: `/order/${orders[1].id}`,
        priority: 'HIGH',
        category: 'order',
        isRead: true,
      }
    }),

    // Promotional notifications
    prisma.notification.create({
      data: {
        userId: users[0].id,
        type: 'promotion',
        title: 'Flash Sale Alert! 🔥',
        message: 'Up to 50% off on Electronics! Limited time offer. Shop now before it ends!',
        data: { categoryId: categories[0].id },
        actionUrl: `/category/${categories[0].id}`,
        priority: 'NORMAL',
        category: 'promotion',
        isRead: false,
      }
    }),

    prisma.notification.create({
      data: {
        userId: users[1].id,
        type: 'promotion',
        title: 'New Fashion Collection',
        message: 'Discover the latest fashion trends! New arrivals from top brands now available.',
        data: { categoryId: categories[1].id },
        actionUrl: `/category/${categories[1].id}`,
        priority: 'NORMAL',
        category: 'promotion',
        isRead: false,
      }
    }),

    // Wishlist notifications
    prisma.notification.create({
      data: {
        userId: users[0].id,
        type: 'wishlist',
        title: 'Wishlist Item on Sale',
        message: 'Great news! An item from your wishlist is now 20% off. Don\'t miss out!',
        data: { productId: electronicsProducts[0].id },
        actionUrl: `/product/${electronicsProducts[0].id}`,
        priority: 'NORMAL',
        category: 'wishlist',
        isRead: false,
      }
    }),

    // System notifications
    prisma.notification.create({
      data: {
        userId: users[0].id,
        type: 'system',
        title: 'Welcome to Our App! 🎉',
        message: 'Thank you for joining us! Explore thousands of products and enjoy exclusive deals.',
        data: {},
        actionUrl: '/home',
        priority: 'NORMAL',
        category: 'system',
        isRead: false,
      }
    }),

    prisma.notification.create({
      data: {
        userId: users[1].id,
        type: 'system',
        title: 'Account Security Update',
        message: 'Your account security settings have been updated successfully.',
        data: {},
        actionUrl: '/settings',
        priority: 'HIGH',
        category: 'system',
        isRead: true,
      }
    }),

    // Additional notifications for other users
    prisma.notification.create({
      data: {
        userId: users[2].id,
        type: 'order',
        title: 'Order Processing',
        message: `Your order #${orders[2].id.slice(-6)} is now being processed in our warehouse.`,
        data: { orderId: orders[2].id },
        actionUrl: `/order/${orders[2].id}`,
        priority: 'NORMAL',
        category: 'order',
        isRead: false,
      }
    }),

    prisma.notification.create({
      data: {
        userId: users[3].id,
        type: 'promotion',
        title: 'Books Sale! 📚',
        message: 'All books are now 30% off! Perfect time to expand your library.',
        data: { categoryId: categories[3].id },
        actionUrl: `/category/${categories[3].id}`,
        priority: 'NORMAL',
        category: 'promotion',
        isRead: false,
      }
    }),
  ]);

  console.log('Seeding completed successfully!');
  console.log(`Created:
  - ${categories.length} categories
  - ${sellers.length} sellers  
  - ${shops.length} shops
  - ${electronicsProducts.length + fashionProducts.length + homeProducts.length + bookProducts.length + sportsProducts.length} products
  - ${users.length} users
  - ${orders.length} orders
  - Multiple order items, reviews, and notifications`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
