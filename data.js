// data.js - Данные товаров
const products = [
    {
        id: 1,
        name: "Portable Bluetooth Speaker",
        category: "AUDIO",
        price: 129.99,
        rating: 4.5,
        reviewCount: 327,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop",
        images: [
            "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1589003077984-894e133dabab?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=600&fit=crop"
        ],
        description: "Take your music anywhere with this powerful portable speaker. Delivers rich, immersive sound with deep bass. Waterproof design perfect for outdoor adventures and pool parties.",
        extendedDesc: "The Portable Bluetooth Speaker features 20W output power, 15 hours of battery life, and IP67 water resistance. Perfect for beach days, camping trips, or just enjoying music at home. Connect via Bluetooth 5.0 for stable connection up to 33 feet.",
        specs: {
            outputPower: "20W",
            batteryLife: "15 hours",
            waterRating: "IP67"
        }
    },
    {
        id: 2,
        name: "Premium Wireless Headphones",
        category: "AUDIO",
        price: 299.99,
        rating: 4.8,
        reviewCount: 51,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
        images: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&h=600&fit=crop"
        ],
        description: "Experience crystal clear audio with active noise cancellation. Premium comfort for extended listening sessions.",
        extendedDesc: "Features 40mm drivers, up to 30 hours battery life, and advanced noise cancellation technology. Includes carrying case and audio cable.",
        specs: {
            driverSize: "40mm",
            batteryLife: "30 hours",
            noiseCancellation: "Active"
        }
    },
    {
        id: 3,
        name: "Professional DSLR Camera",
        category: "PHOTOGRAPHY",
        price: 2499.99,
        rating: 4.9,
        reviewCount: 15,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop",
        images: [
            "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?w=600&h=600&fit=crop"
        ],
        description: "Professional-grade DSLR with 24.2MP sensor and 4K video capability. Perfect for photography enthusiasts.",
        extendedDesc: "Includes 18-55mm lens kit, 24.2MP CMOS sensor, 4K video recording, and Wi-Fi connectivity for easy sharing.",
        specs: {
            sensor: "24.2MP CMOS",
            video: "4K UHD",
            lens: "18-55mm"
        }
    },
    {
        id: 4,
        name: "Professional Laptop Pro",
        category: "COMPUTERS",
        price: 1899.99,
        rating: 4.7,
        reviewCount: 14,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop",
        images: [
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&h=600&fit=crop"
        ],
        description: "High-performance laptop for professionals. Perfect for development, design, and multitasking.",
        extendedDesc: "16GB RAM, 512GB SSD, Intel Core i7 processor, 15.6-inch 4K display, and all-day battery life.",
        specs: {
            processor: "Intel Core i7",
            ram: "16GB",
            storage: "512GB SSD"
        }
    },
    {
        id: 5,
        name: "Smart Fitness Watch Ultra",
        category: "WEARABLES",
        price: 449.99,
        rating: 4.6,
        reviewCount: 41,
        image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400&h=400&fit=crop",
        images: [
            "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=600&h=600&fit=crop"
        ],
        description: "Track your fitness goals with advanced health monitoring. GPS, heart rate, and sleep tracking included.",
        extendedDesc: "Always-on display, 7-day battery life, ECG monitoring, and 50m water resistance. Perfect for athletes and fitness enthusiasts.",
        specs: {
            display: "Always-on AMOLED",
            battery: "7 days",
            waterResistance: "50m"
        }
    },
    {
        id: 6,
        name: "Ultra-Thin Tablet Pro",
        category: "TABLETS",
        price: 799.99,
        rating: 4.8,
        reviewCount: 14,
        image: "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=400&h=400&fit=crop",
        images: [
            "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&h=600&fit=crop",
            "https://images.unsplash.com/photo-1589739900243-4b52cd9dd8df?w=600&h=600&fit=crop"
        ],
        description: "Ultra-thin and lightweight tablet with stunning display. Perfect for productivity and entertainment.",
        extendedDesc: "11-inch Liquid Retina display, A14 Bionic chip, up to 10 hours battery life, and support for Apple Pencil.",
        specs: {
            display: "11-inch Liquid Retina",
            processor: "A14 Bionic",
            battery: "10 hours"
        }
    }
];