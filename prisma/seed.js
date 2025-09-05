const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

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
        categoryId: categories[0].id, // Electronics
        sellerId: sellers[0].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Fashion Forward',
        description: 'Latest trends in fashion and accessories',
        categoryId: categories[1].id, // Fashion
        sellerId: sellers[1].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Cozy Home Decor',
        description: 'Beautiful items to make your house a home',
        categoryId: categories[2].id, // Home & Garden
        sellerId: sellers[2].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Page Turner Books',
        description: 'Discover your next favorite book',
        categoryId: categories[3].id, // Books
        sellerId: sellers[3].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Active Life Sports',
        description: 'Equipment for an active lifestyle',
        categoryId: categories[4].id, // Sports
        sellerId: sellers[4].id
      }
    })
  ]);

  // Create Products - Electronics
  console.log('Creating electronics products...');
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

  // Create Products - Fashion
  console.log('Creating fashion products...');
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
    })
  ]);

  // Create Order Items
  console.log('Creating order items...');
  await Promise.all([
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
    prisma.orderItem.create({
      data: {
        orderId: orders[1].id,
        productId: fashionProducts[0].id, // Designer Dress
        quantity: 1
      }
    })
  ]);

  // Create Reviews
  console.log('Creating reviews...');
  await Promise.all([
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Amazing phone! The camera quality is outstanding and the performance is incredibly smooth.',
        userId: users[0].id,
        productId: electronicsProducts[0].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Great noise cancellation, but could be more comfortable for long use.',
        userId: users[0].id,
        productId: electronicsProducts[3].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Perfect fit and beautiful design. Got so many compliments!',
        userId: users[1].id,
        productId: fashionProducts[0].id
      }
    })
  ]);

  console.log('Seeding completed successfully!');
  console.log(`Created:
  - ${categories.length} categories
  - ${sellers.length} sellers  
  - ${shops.length} shops
  - ${electronicsProducts.length + fashionProducts.length} products
  - ${users.length} users
  - ${orders.length} orders
  - Multiple order items and reviews`);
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
