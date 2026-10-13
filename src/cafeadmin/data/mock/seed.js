// First-run sample data so the panel looks realistic immediately. This is the
// ONLY place fabricated records live; every page reads through the repository
// layer. Prices are integer minor units (paise).

import { slugify } from "../../lib/slug.js";

const T = (daysAgo, hour = 9) => {
    const date = new Date(Date.UTC(2026, 1, 14, hour, 0, 0));
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString();
};

function category(cafeId, name, description, displayOrder, daysAgo) {
    return {
        id: `cat_${cafeId}_${displayOrder + 1}`,
        cafeId,
        name,
        slug: slugify(name),
        description,
        image: "",
        displayOrder,
        status: "active",
        createdAt: T(daysAgo),
        updatedAt: T(daysAgo - 1),
    };
}

function item(cafeId, categoryId, seed) {
    const now = T(seed.daysAgo ?? 12);
    return {
        id: `item_${cafeId}_${seed.slug}`,
        cafeId,
        categoryId,
        name: seed.name,
        slug: seed.slug,
        shortDescription: seed.shortDescription ?? "",
        description: seed.description ?? "",
        image: seed.image ?? "",
        price: seed.price,
        compareAtPrice: seed.compareAtPrice ?? null,
        currency: seed.currency ?? "INR",
        itemType: seed.itemType ?? "food",
        dietaryTags: seed.dietaryTags ?? [],
        preparationTime: seed.preparationTime ?? null,
        isAvailable: seed.isAvailable ?? true,
        isFeatured: seed.isFeatured ?? false,
        displayOrder: seed.displayOrder ?? 0,
        status: seed.status ?? "active",
        createdAt: now,
        updatedAt: T(seed.daysAgo ?? 12),
    };
}

/**
 * Site-wide guest testimonials (they describe the property, not one cafe).
 * These mirror the published sample reviews in src/data/testimonials.js so the
 * panel starts with realistic content the owner can edit.
 */
export function createSeedTestimonials() {
    return [
        {
            id: "t-1",
            name: "Ananya Sharma",
            location: "New Delhi",
            quote: "We came for two nights and ended up extending by one. The room was quiet, the view was unreal, and the chai downstairs is now something I think about weekly.",
            rating: 5,
            context: "Stayed with family",
            createdAt: T(34),
            updatedAt: T(30),
        },
        {
            id: "t-2",
            name: "Rohan Mehta",
            location: "Bengaluru",
            quote: "Perfect stop on our drive to Manali. Clean rooms, genuinely good coffee, and they let us keep our bags while we went walking. No fuss at all.",
            rating: 5,
            context: "Stayed for a night",
            createdAt: T(28),
            updatedAt: T(28),
        },
        {
            id: "t-3",
            name: "Priya & Amit Nair",
            location: "Chandigarh",
            quote: "Booked the family stay for six of us. Plenty of space, the food was fresh and simple, and the staff made the kids feel at home. We are already planning to return.",
            rating: 5,
            context: "Group of six",
            createdAt: T(21),
            updatedAt: T(19),
        },
        {
            id: "t-4",
            name: "Karan Thakur",
            location: "Delhi",
            quote: "The slow pace is the whole point. No loud music, no rush — just hills, good food and a comfortable bed. Exactly what I needed after a long week.",
            rating: 4,
            context: "Stayed solo",
            createdAt: T(15),
            updatedAt: T(15),
        },
        {
            id: "t-5",
            name: "Meera Joshi",
            location: "Pune",
            quote: "The Siddu was the highlight of our trip. Ask for it if you have not had it before. Staff is warm and the location is beautiful.",
            rating: 5,
            context: "Visited the café",
            createdAt: T(9),
            updatedAt: T(8),
        },
        {
            id: "t-6",
            name: "Vikram Singh",
            location: "Chandigarh",
            quote: "Great for a long weekend with friends. Rooms are comfortable and honest — nothing fancy, just done well. Good Wi-Fi too, which mattered for us.",
            rating: 4,
            context: "Stayed with friends",
            createdAt: T(4),
            updatedAt: T(3),
        },
    ];
}

export function createSeedDatabase() {
    const cafe1 = "cafe_pahadi";
    const cafe2 = "cafe_roasters";

    const categories = [
        category(cafe1, "Coffee", "Slow brewed and unhurried, the way coffee in the mountains should be.", 0, 40),
        category(cafe1, "Tea & Chai", "Warm cups for foggy mornings and cold afternoons.", 1, 38),
        category(cafe1, "Snacks & Bakery", "Light bites to enjoy while you watch the hills roll by.", 2, 30),
        category(cafe1, "Meals", "Simple, filling plates made with local and seasonal ingredients.", 3, 26),
        category(cafe2, "Espresso Bar", "The core rotation at the roastery counter.", 0, 20),
        category(cafe2, "Beans & Brews", "Retail bags and take-home brews.", 1, 18),
    ];

    const cat1 = {
        coffee: `cat_${cafe1}_1`,
        tea: `cat_${cafe1}_2`,
        snacks: `cat_${cafe1}_3`,
        meals: `cat_${cafe1}_4`,
    };
    const cat2 = {
        espresso: `cat_${cafe2}_1`,
        beans: `cat_${cafe2}_2`,
    };

    const menuItems = [
        item(cafe1, cat1.coffee, { name: "Espresso", slug: "espresso", price: 15000, itemType: "beverage", dietaryTags: ["vegan"], shortDescription: "A short, strong shot to start the day.", preparationTime: 3, displayOrder: 0, isFeatured: true }),
        item(cafe1, cat1.coffee, { name: "Cappuccino", slug: "cappuccino", price: 22000, itemType: "beverage", dietaryTags: ["vegetarian"], shortDescription: "Double shot under a thick layer of steamed milk foam.", preparationTime: 5, displayOrder: 1 }),
        item(cafe1, cat1.coffee, { name: "Cold Brew", slug: "cold-brew", price: 26000, compareAtPrice: 30000, itemType: "beverage", dietaryTags: ["vegan"], shortDescription: "Steeped overnight for a smoother, less bitter cup.", preparationTime: 4, displayOrder: 2, isFeatured: true }),
        item(cafe1, cat1.coffee, { name: "Filter / Pour Over", slug: "filter-pour-over", price: 24000, itemType: "beverage", dietaryTags: ["vegan"], shortDescription: "Single-origin beans, brewed the slow way.", preparationTime: 8, displayOrder: 3 }),
        item(cafe1, cat1.coffee, { name: "Hot Chocolate", slug: "hot-chocolate", price: 24000, itemType: "beverage", dietaryTags: ["vegetarian"], shortDescription: "Dark chocolate and steamed milk, mountain evenings included.", preparationTime: 6, displayOrder: 4, isAvailable: false }),

        item(cafe1, cat1.tea, { name: "Masala Chai", slug: "masala-chai", price: 12000, itemType: "beverage", dietaryTags: ["vegetarian"], shortDescription: "Our own blend, boiled the traditional way.", preparationTime: 6, displayOrder: 0, isFeatured: true }),
        item(cafe1, cat1.tea, { name: "Green Tea", slug: "green-tea", price: 12000, itemType: "beverage", dietaryTags: ["vegan", "gluten-free"], shortDescription: "Light and clean, best with the mountain view.", preparationTime: 4, displayOrder: 1 }),
        item(cafe1, cat1.tea, { name: "Black Tea", slug: "black-tea", price: 10000, itemType: "beverage", dietaryTags: ["vegan"], shortDescription: "Strong Assam or Nilgiri, with or without milk.", preparationTime: 4, displayOrder: 2 }),
        item(cafe1, cat1.tea, { name: "Herbal / Tisane", slug: "herbal-tisane", price: 13000, itemType: "beverage", dietaryTags: ["vegan", "gluten-free"], shortDescription: "Ginger, tulsi and lemon grass infusions.", preparationTime: 5, displayOrder: 3 }),

        item(cafe1, cat1.snacks, { name: "Butter Croissant", slug: "butter-croissant", price: 18000, itemType: "food", dietaryTags: ["vegetarian"], shortDescription: "Baked fresh each morning.", preparationTime: 2, displayOrder: 0 }),
        item(cafe1, cat1.snacks, { name: "Veg Puff", slug: "veg-puff", price: 15000, itemType: "food", dietaryTags: ["vegetarian"], shortDescription: "Spiced potato and peas, straight from the oven.", preparationTime: 3, displayOrder: 1, isAvailable: false }),
        item(cafe1, cat1.snacks, { name: "Scones with Jam & Cream", slug: "scones-jam-cream", price: 20000, itemType: "food", dietaryTags: ["vegetarian"], shortDescription: "Served warm with seasonal fruit.", preparationTime: 6, displayOrder: 2 }),
        item(cafe1, cat1.snacks, { name: "Peanut Chikki", slug: "peanut-chikki", price: 12000, itemType: "food", dietaryTags: ["vegan", "gluten-free"], shortDescription: "A classic hill-country sweet.", preparationTime: 1, displayOrder: 3 }),

        item(cafe1, cat1.meals, { name: "Pahadi Thukpa", slug: "pahadi-thukpa", price: 32000, itemType: "food", dietaryTags: ["vegetarian"], shortDescription: "A warm bowl of noodles, vegetables and our mountain broth.", preparationTime: 18, displayOrder: 0, isFeatured: true }),
        item(cafe1, cat1.meals, { name: "Grilled Sandwich", slug: "grilled-sandwich", price: 28000, itemType: "food", dietaryTags: ["vegetarian"], shortDescription: "Farm cheese and garden vegetables on toasted bread.", preparationTime: 12, displayOrder: 1 }),
        item(cafe1, cat1.meals, { name: "Dal & Rice", slug: "dal-and-rice", price: 26000, itemType: "food", dietaryTags: ["vegan", "gluten-free"], shortDescription: "Lentils, rice and a seasonal side. Comfort food, done simply.", preparationTime: 15, displayOrder: 2 }),
        item(cafe1, cat1.meals, { name: "Siddu", slug: "siddu", price: 30000, itemType: "food", dietaryTags: ["vegetarian"], shortDescription: "Steamed wheat dumplings, served with ghee or dal.", preparationTime: 20, displayOrder: 3, isFeatured: true }),

        item(cafe2, cat2.espresso, { name: "Single Origin Espresso", slug: "single-origin-espresso", price: 18000, itemType: "beverage", dietaryTags: ["vegan"], shortDescription: "Rotating single-origin shot, ask for today's lot.", preparationTime: 4, displayOrder: 0, isFeatured: true }),
        item(cafe2, cat2.espresso, { name: "Cortado", slug: "cortado", price: 20000, itemType: "beverage", dietaryTags: ["vegetarian"], shortDescription: "Equal parts espresso and warm milk.", preparationTime: 4, displayOrder: 1 }),
        item(cafe2, cat2.beans, { name: "House Blend — 250g", slug: "house-blend-250g", price: 45000, itemType: "other", dietaryTags: ["vegan", "gluten-free"], shortDescription: "Our everyday blend, whole bean or ground.", displayOrder: 0 }),
        item(cafe2, cat2.beans, { name: "Seasonal Single Origin — 250g", slug: "seasonal-single-origin-250g", price: 62000, compareAtPrice: 70000, itemType: "other", dietaryTags: ["vegan", "gluten-free"], shortDescription: "A rotating micro-lot, roasted weekly.", displayOrder: 1, isAvailable: false }),
    ];

    const cafes = [
        {
            id: cafe1,
            name: "Pahadi Rovers Café",
            slug: "pahadi-rovers-cafe",
            description: "The original hill café and stay — coffee, comfort food and slow mountain mornings.",
            logo: "",
            address: "Demo Property, Mountain Road, Kasauli, Himachal Pradesh 173204",
            phone: "+91 98765 43210",
            email: "hello@pahadirover.example",
            openingHours: "8:00 AM – 10:00 PM, daily",
            currency: "INR",
            timezone: "Asia/Kolkata",
            status: "active",
            createdAt: T(45),
            updatedAt: T(3),
        },
        {
            id: cafe2,
            name: "Rover Roasters",
            slug: "rover-roasters",
            description: "Our small-batch roastery counter — espresso, retail beans and take-home brews.",
            logo: "",
            address: "Lower Bazaar, Kasauli, Himachal Pradesh 173204",
            phone: "+91 98765 43211",
            email: "roasters@pahadirover.example",
            openingHours: "9:00 AM – 7:00 PM, Tue–Sun",
            currency: "INR",
            timezone: "Asia/Kolkata",
            status: "inactive",
            createdAt: T(20),
            updatedAt: T(1),
        },
    ];

    return { cafes, categories, menuItems, testimonials: createSeedTestimonials() };
}
