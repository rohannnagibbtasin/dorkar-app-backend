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
        name: 'Grocery',
        nameLocal: 'মুদির দোকান',
        icon: '🛒',
        description: 'Rice, lentils, oil, sugar, salt, spices, vegetables, and daily essentials'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Pharmacy',
        nameLocal: 'ফার্মেসি',
        icon: '💊',
        description: 'Medicines, vitamins, medical equipment, and healthcare products'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Fashion & Garments',
        nameLocal: 'ফ্যাশন ও পোশাক',
        icon: '�',
        description: 'Clothing, shoes, accessories, traditional and western wear'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Mobile Shop',
        nameLocal: 'মোবাইল দোকান',
        icon: '📱',
        description: 'Smartphones, tablets, accessories, chargers, and mobile gadgets'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Restaurant & Food Hotel',
        nameLocal: 'রেস্টুরেন্ট ও খাবার হোটেল',
        icon: '�',
        description: 'Ready meals, biryani, fast food, traditional dishes, and restaurant services'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Library & Stationery',
        nameLocal: 'লাইব্রেরি ও স্টেশনারি',
        icon: '�',
        description: 'Books, notebooks, pens, educational materials, and stationery items'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Furniture',
        nameLocal: 'আসবাবপত্র',
        icon: '🪑',
        description: 'Plastic, wood, and modern furniture - beds, sofas, tables, chairs'
      }
    })
  ]);

  // Create Sellers
  console.log('Creating sellers...');
  const sellers = await Promise.all([
    prisma.seller.create({
      data: {
        email: 'grocery.seller@example.com',
        name: 'Rahman Grocery Store',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'pharmacy.seller@example.com',
        name: 'HealthPlus Pharmacy',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'fashion.seller@example.com',
        name: 'Trendy Fashion House',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'mobile.seller@example.com',
        name: 'Mobile World',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'restaurant.seller@example.com',
        name: 'Taste House Restaurant',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'stationery.seller@example.com',
        name: 'Book House & Stationery',
        password: await bcrypt.hash('password123', 10)
      }
    }),
    prisma.seller.create({
      data: {
        email: 'furniture.seller@example.com',
        name: 'Comfort Home Furniture',
        password: await bcrypt.hash('password123', 10)
      }
    })
  ]);

  // Create Shops
  console.log('Creating shops...');
  const shops = await Promise.all([
    prisma.shop.create({
      data: {
        name: 'FreshMart Grocery',
        description: 'Fresh rice, lentils, oil, sugar, salt and daily essentials',
        categoryId: categories[0].id, // Grocery
        sellerId: sellers[0].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'HealthPlus Pharmacy',
        description: 'Quality medicines, vitamins and healthcare products',
        categoryId: categories[1].id, // Pharmacy
        sellerId: sellers[1].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Trendy Fashion Hub',
        description: 'Latest fashion trends, traditional and western clothing',
        categoryId: categories[2].id, // Fashion & Garments
        sellerId: sellers[2].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Smart Mobile World',
        description: 'Latest smartphones, tablets and mobile accessories',
        categoryId: categories[3].id, // Mobile Shop
        sellerId: sellers[3].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Taste House Restaurant',
        description: 'Delicious traditional and modern dishes',
        categoryId: categories[4].id, // Restaurant & Food Hotel
        sellerId: sellers[4].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Book House & Study Point',
        description: 'Educational books, stationery and learning materials',
        categoryId: categories[5].id, // Library & Stationery
        sellerId: sellers[5].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Comfort Home Furniture',
        description: 'Quality wooden, plastic and modern furniture',
        categoryId: categories[6].id, // Furniture
        sellerId: sellers[6].id
      }
    })
  ]);

  // Create Products - Grocery
  console.log('Creating grocery products...');
  const groceryProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Basmati Rice',
        description: 'Premium quality basmati rice - 5kg pack',
        price: 15.99,
        imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Red Lentils (Masur Dal)',
        description: 'Fresh red lentils - 1kg pack',
        price: 3.99,
        imageUrl: 'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Mustard Oil',
        description: 'Pure mustard oil for cooking - 1 liter',
        price: 4.99,
        imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500',
        categoryId: categories[0].id,
        shopId: shops[0].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Sugar',
        description: 'White refined sugar - 1kg pack',
        price: 2.99,
        imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500',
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

  // Create Pharmacy Products
  console.log('Creating pharmacy products...');
  const pharmacyProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Napa Extra',
        description: 'Paracetamol 500mg + Caffeine 65mg tablets for fever and pain relief',
        price: 85,
        imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Seclo 20',
        description: 'Omeprazole 20mg capsules for acidity and gastric problems',
        price: 120,
        imageUrl: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Tofen',
        description: 'Diclofenac sodium tablets for pain and inflammation',
        price: 95,
        imageUrl: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=500',
        categoryId: categories[1].id,
        shopId: shops[1].id
      }
    })
  ]);

  // Create Mobile Products
  console.log('Creating mobile products...');
  const mobileProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Samsung Galaxy A54',
        description: '128GB, 6GB RAM, Triple Camera, Android smartphone',
        price: 42000,
        imageUrl: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500',
        categoryId: categories[3].id,
        shopId: shops[3].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'iPhone 13',
        description: '128GB, A15 Bionic chip, Dual camera system',
        price: 85000,
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500',
        categoryId: categories[3].id,
        shopId: shops[3].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Xiaomi Redmi Note 12',
        description: '128GB, 6GB RAM, 50MP camera, Fast charging',
        price: 28000,
        imageUrl: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500',
        categoryId: categories[3].id,
        shopId: shops[3].id
      }
    })
  ]);

  // Create Restaurant Products
  console.log('Creating restaurant products...');
  const restaurantProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Chicken Biryani',
        description: 'Aromatic basmati rice with tender chicken and authentic spices',
        price: 280,
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=500',
        categoryId: categories[4].id,
        shopId: shops[4].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Beef Tehari',
        description: 'Traditional beef tehari with fragrant rice and meat',
        price: 320,
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=500',
        categoryId: categories[4].id,
        shopId: shops[4].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Fish Curry with Rice',
        description: 'Bengali fish curry served with steamed rice',
        price: 250,
        imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500',
        categoryId: categories[4].id,
        shopId: shops[4].id
      }
    })
  ]);

  // Create Books & Stationery Products
  console.log('Creating books and stationery products...');
  const booksProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Exercise Notebook',
        description: 'High quality 100-page ruled exercise book',
        price: 45,
        imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
        categoryId: categories[5].id,
        shopId: shops[5].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Ballpoint Pen Set',
        description: 'Pack of 5 blue ballpoint pens',
        price: 75,
        imageUrl: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500',
        categoryId: categories[5].id,
        shopId: shops[5].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'HSC Math Book',
        description: 'Higher Secondary mathematics guidebook',
        price: 350,
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500',
        categoryId: categories[5].id,
        shopId: shops[5].id
      }
    })
  ]);

  // Create Furniture Products
  console.log('Creating furniture products...');
  const furnitureProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Wooden Study Table',
        description: 'Solid wood study table with drawers',
        price: 8500,
        imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500',
        categoryId: categories[6].id,
        shopId: shops[6].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Office Chair',
        description: 'Ergonomic office chair with lumbar support',
        price: 5200,
        imageUrl: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500',
        categoryId: categories[6].id,
        shopId: shops[6].id
      }
    }),
    prisma.product.create({
      data: {
        name: 'Bookshelf',
        description: '5-tier wooden bookshelf for home or office',
        price: 6800,
        imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500',
        categoryId: categories[6].id,
        shopId: shops[6].id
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
        productId: groceryProducts[0].id, // Basmati Rice
        quantity: 2
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[0].id,
        productId: pharmacyProducts[0].id, // Napa Extra
        quantity: 1
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[1].id,
        productId: fashionProducts[0].id, // Cotton Saree
        quantity: 1
      }
    }),
    prisma.orderItem.create({
      data: {
        orderId: orders[1].id,
        productId: mobileProducts[0].id, // Samsung Galaxy A54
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
        comment: 'Excellent quality rice! Very fresh and tasty. Perfect for daily cooking.',
        userId: users[0].id,
        productId: groceryProducts[0].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Effective medicine for fever and pain relief. Works quickly.',
        userId: users[0].id,
        productId: pharmacyProducts[0].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Beautiful saree with excellent fabric quality. Perfect for special occasions!',
        userId: users[1].id,
        productId: fashionProducts[0].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Great smartphone with good camera quality. Value for money!',
        userId: users[1].id,
        productId: mobileProducts[0].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 5,
        comment: 'Delicious biryani! Authentic taste and perfect spices. Highly recommended!',
        userId: users[0].id,
        productId: restaurantProducts[0].id
      }
    }),
    prisma.review.create({
      data: {
        rating: 4,
        comment: 'Good quality notebook with smooth paper. Perfect for writing.',
        userId: users[1].id,
        productId: booksProducts[0].id
      }
    })
  ]);

  console.log('Seeding completed successfully!');
  console.log(`Created:
  - ${categories.length} categories
  - ${sellers.length} sellers  
  - ${shops.length} shops
  - ${groceryProducts.length + pharmacyProducts.length + fashionProducts.length + mobileProducts.length + restaurantProducts.length + booksProducts.length + furnitureProducts.length} products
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
