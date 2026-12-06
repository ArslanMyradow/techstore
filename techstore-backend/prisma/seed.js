/**
 * Идемпотентное наполнение БД: промокод SAVE10, администратор, 16 товаров (минимум 3 картинки у каждого).
 * Запуск: npm run db:seed  (или автоматически при SEED_ON_START=true)
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Одно фото Unsplash в трёх разных кадрах -> 3 URL для слайдера. Реальные фото можно загрузить в Cloudinary через POST /api/uploads/images
const imgs = (photo) => [
  `https://images.unsplash.com/${photo}?w=600&h=600&fit=crop`,
  `https://images.unsplash.com/${photo}?w=600&h=600&fit=crop&crop=entropy`,
  `https://images.unsplash.com/${photo}?w=600&h=600&fit=crop&crop=edges`,
];

const products = [
  { title: 'Portable Bluetooth Speaker', category: 'AUDIO', price: 129.99, rating: 4.2, reviewCount: 327, photo: 'photo-1608043152269-423dbba4e7e1', short: 'Take your music anywhere with this powerful portable speaker.', desc: '20W output power, 15 hours of battery life, and IP67 water resistance.', specs: { outputPower: '20W', batteryLife: '15 hours', waterRating: 'IP67' }, stock: 40 },
  { title: 'Premium Wireless Headphones', category: 'AUDIO', price: 299.99, rating: 5.0, reviewCount: 51, photo: 'photo-1505740420928-5e560c06d30e', short: 'Experience crystal clear audio with active noise cancellation.', desc: '40mm drivers, up to 30 hours battery life, and advanced noise cancellation.', specs: { driverSize: '40mm', batteryLife: '30 hours', noiseCancellation: 'Active' }, stock: 25 },
  { title: 'Professional DSLR Camera', category: 'PHOTOGRAPHY', price: 2499.99, rating: 4.9, reviewCount: 15, photo: 'photo-1516035069371-29a1b244cc32', short: 'Professional-grade DSLR with 24.2MP sensor and 4K video.', desc: '18-55mm lens kit, 24.2MP CMOS sensor, 4K video recording, Wi-Fi connectivity.', specs: { sensor: '24.2MP CMOS', video: '4K UHD', lens: '18-55mm' }, stock: 8 },
  { title: 'Professional Laptop Pro', category: 'COMPUTERS', price: 1899.99, rating: 3.5, reviewCount: 14, photo: 'photo-1496181133206-80ce9b88a853', short: 'High-performance laptop for professionals.', desc: '16GB RAM, 512GB SSD, Intel Core i7 processor, 15.6-inch 4K display.', specs: { processor: 'Intel Core i7', ram: '16GB', storage: '512GB SSD' }, stock: 12 },
  { title: 'Smart Fitness Watch Ultra', category: 'WEARABLES', price: 449.99, rating: 4.6, reviewCount: 41, photo: 'photo-1579586337278-3befd40fd17a', short: 'Track your fitness goals with advanced health monitoring.', desc: 'Always-on display, 7-day battery life, ECG monitoring, 50m water resistance.', specs: { display: 'AMOLED', battery: '7 days', waterResistance: '50m' }, stock: 30 },
  { title: 'Ultra-Thin Tablet Pro', category: 'TABLETS', price: 799.99, rating: 5.0, reviewCount: 14, photo: 'photo-1585790050230-5dd28404ccb9', short: 'Ultra-thin and lightweight tablet with stunning display.', desc: '11-inch Liquid Retina display, A14 Bionic chip, Apple Pencil support.', specs: { display: '11-inch Retina', processor: 'A14 Bionic', battery: '10 hours' }, stock: 18 },
  { title: 'True Wireless Earbuds', category: 'AUDIO', price: 159.99, rating: 3.2, reviewCount: 210, photo: 'photo-1590658268037-6bf12165a8df', short: 'Immersive sound quality with active noise cancellation.', desc: '8 hours of playtime, wireless charging case, and IPX4 sweat resistance.', specs: { batteryLife: '8 hours', charging: 'Wireless', resistance: 'IPX4' }, stock: 60 },
  { title: 'RGB Mechanical Keyboard', category: 'COMPUTERS', price: 129.5, rating: 4.8, reviewCount: 85, photo: 'photo-1595225476474-87563907a212', short: 'Tactile mechanical switches with customizable RGB backlighting.', desc: 'Durable aluminum frame, anti-ghosting keys, detachable wrist rest.', specs: { switches: 'Blue', layout: 'Full-size', connection: 'USB-C' }, stock: 45 },
  { title: 'Pro Gaming Mouse', category: 'COMPUTERS', price: 79.99, rating: 4.1, reviewCount: 150, photo: 'photo-1527814050087-3793815479db', short: 'Ultra-lightweight gaming mouse with high-precision optical sensor.', desc: '16000 DPI sensor, 6 programmable buttons, customizable RGB lighting.', specs: { dpi: '16000', buttons: '6', weight: '65g' }, stock: 70 },
  { title: 'Mirrorless Camera Vlog', category: 'PHOTOGRAPHY', price: 1299.99, rating: 5.0, reviewCount: 45, photo: 'photo-1516724562728-afc824a36e84', short: 'Compact mirrorless camera perfect for vlogging.', desc: 'Flip screen, 4K 60fps video, fast autofocus, and lightweight body.', specs: { sensor: 'APS-C', video: '4K 60fps', mount: 'Sony E' }, stock: 10 },
  { title: 'Active Fitness Band', category: 'WEARABLES', price: 89.99, rating: 3.8, reviewCount: 112, photo: 'photo-1575311373937-040b8e1fd5b6', short: 'Slim fitness tracker with heart rate monitor.', desc: '14-day battery life, 5ATM water resistance, smartphone notifications.', specs: { battery: '14 days', display: 'Color OLED', resistance: '5ATM' }, stock: 80 },
  { title: '4K Ultra HD Monitor', category: 'COMPUTERS', price: 499.99, rating: 4.7, reviewCount: 64, photo: 'photo-1527443224154-c4a3942d3acf', short: 'Stunning 27-inch 4K display with vibrant colors.', desc: 'IPS panel, HDR10 support, and USB-C connectivity for Mac and PC.', specs: { size: '27-inch', resolution: '3840x2160', panel: 'IPS' }, stock: 20 },
  { title: 'Studio Condenser Microphone', category: 'AUDIO', price: 199.0, rating: 4.9, reviewCount: 92, photo: 'photo-1590602847861-f357a9332bbc', short: 'Professional USB microphone for podcasting and streaming.', desc: 'Cardioid polar pattern, zero-latency monitoring, heavy-duty metal build.', specs: { pattern: 'Cardioid', connection: 'USB-C', sampleRate: '24-bit/192kHz' }, stock: 35 },
  { title: 'Portable External SSD', category: 'COMPUTERS', price: 149.99, rating: 5.0, reviewCount: 320, photo: 'photo-1531492746076-161ca9bcad58', short: 'Fast and durable external SSD for on-the-go storage.', desc: '1TB capacity, read speeds up to 1050MB/s, shock-resistant design.', specs: { capacity: '1TB', speed: '1050MB/s', connection: 'USB 3.2' }, stock: 55 },
  { title: 'Drone 4K Camera', category: 'PHOTOGRAPHY', price: 899.99, rating: 3.4, reviewCount: 76, photo: 'photo-1473968512647-3e447244af8f', short: 'Capture stunning aerial shots with this foldable 4K drone.', desc: '3-axis gimbal, 30 minutes flight time, GPS return-to-home feature.', specs: { camera: '4K UHD', flightTime: '30 mins', range: '10km' }, stock: 9 },
  { title: 'Smart Home Display', category: 'TABLETS', price: 129.99, rating: 4.4, reviewCount: 180, photo: 'photo-1543512214-318c7553f230', short: 'Control your smart home and view recipes with this handy display.', desc: '7-inch touchscreen, built-in voice assistant, high-quality speaker.', specs: { display: '7-inch', voice: 'Built-in', camera: 'HD Video' }, stock: 28 },
];

async function main() {
  await prisma.promoCode.upsert({
    where: { code: 'SAVE10' },
    update: { discountPercentage: 10, isActive: true },
    create: { code: 'SAVE10', discountPercentage: 10, isActive: true },
  });

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@techstore.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin12345';
  const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    await prisma.user.create({
      data: { email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 10), role: 'admin' },
    });
    console.log(`[seed] создан админ ${adminEmail}`);
  }

  let created = 0;
  for (const p of products) {
    const exists = await prisma.product.findFirst({ where: { title: p.title } });
    if (exists) continue;
    await prisma.product.create({
      data: {
        title: p.title,
        shortDescription: p.short,
        description: p.desc,
        category: p.category,
        price: p.price,
        rating: p.rating,
        reviewCount: p.reviewCount,
        images: imgs(p.photo),
        specs: p.specs,
        stockQuantity: p.stock,
      },
    });
    created++;
  }
  console.log(`[seed] готово, добавлено товаров: ${created}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
