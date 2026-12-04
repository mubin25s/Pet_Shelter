import bcrypt from 'bcryptjs';
import { User, ShopProduct } from './models.js';

export const DEMO_SHOP_PRODUCTS = [
  // 1. Food & Nutrition
  { name: 'Premium Pet Food Kibble (3kg)', category: 'Food & Nutrition', pet_type: 'Dogs & Cats', price: 24.99, stock: 35, icon: '🥣', description: 'Balanced protein-rich dry pet food for daily energy and shiny coats.' },
  { name: 'Soft Training Treats (250g)', category: 'Food & Nutrition', pet_type: 'Dogs & Cats', price: 7.50, stock: 50, icon: '🦴', description: 'Bite-sized savory rewards ideal for positive reinforcement training.' },
  { name: 'Organic Timothy Hay (1.5kg)', category: 'Food & Nutrition', pet_type: 'Rabbits & Small Pets', price: 11.99, stock: 28, icon: '🌾', description: 'Fresh sun-cured timothy hay supporting healthy digestion for rabbits.' },
  { name: 'Natural Cuttlebone (Pack of 3)', category: 'Food & Nutrition', pet_type: 'Birds', price: 4.99, stock: 40, icon: '🐚', description: 'Calcium-rich natural cuttlebone for strong beaks and healthy birds.' },

  // 2. Feeding & Hydration
  { name: 'Non-Slip Stainless Food Bowl', category: 'Feeding & Hydration', pet_type: 'Dogs & Cats', price: 9.99, stock: 45, icon: '🍽️', description: 'Dishwasher-safe stainless steel food bowl with anti-skid rubber base.' },
  { name: 'Deep Ceramic Water Bowl', category: 'Feeding & Hydration', pet_type: 'Dogs & Cats', price: 11.50, stock: 38, icon: '💧', description: 'Heavy ceramic water bowl that stays cool and resists tipping.' },
  { name: 'No-Drip Cage Water Bottle (500ml)', category: 'Feeding & Hydration', pet_type: 'Rabbits & Small Pets', price: 8.49, stock: 30, icon: '🍼', description: 'Stainless-steel ball-tip water bottle that clips cleanly onto cages.' },
  { name: 'Quiet Flow Pet Water Fountain', category: 'Feeding & Hydration', pet_type: 'Cats & Small Dogs', price: 29.99, stock: 18, icon: '⛲', description: 'Circulating filtered water fountain encouraging healthy daily hydration.' },

  // 3. Bedding & Habitat
  { name: 'Orthopedic Plush Pet Bed', category: 'Bedding & Habitat', pet_type: 'Dogs & Cats', price: 34.99, stock: 22, icon: '🛏️', description: 'Ultra-soft bolstered sleeping bed with washable zippered cover.' },
  { name: 'Warm Fleece Pet Blanket', category: 'Bedding & Habitat', pet_type: 'All Pets', price: 12.99, stock: 42, icon: '🧣', description: 'Cozy machine-washable fleece throw for crates, sofas, and beds.' },
  { name: 'Foldable Wire Training Crate', category: 'Bedding & Habitat', pet_type: 'Dogs', price: 54.99, stock: 14, icon: '🏠', description: 'Sturdy two-door metal crate with removable leak-proof tray.' },
  { name: 'Spacious Bird & Small Pet Cage', category: 'Bedding & Habitat', pet_type: 'Birds & Small Pets', price: 64.99, stock: 10, icon: '🕸️', description: 'Powder-coated habitat cage with wide access doors and pull-out tray.' },
  { name: 'Modular Indoor Pet Enclosure', category: 'Bedding & Habitat', pet_type: 'Rabbits & Puppies', price: 48.00, stock: 12, icon: '🏡', description: 'Expandable playpen enclosure for safe indoor exercise and rest.' },
  { name: 'Ventilated Travel Carrier', category: 'Bedding & Habitat', pet_type: 'Cats & Small Dogs', price: 32.50, stock: 20, icon: '🧳', description: 'Airline-friendly hard-shell travel carrier with secure latch.' },
  { name: 'Natural Wood Bird Perches (Set of 3)', category: 'Bedding & Habitat', pet_type: 'Birds', price: 9.50, stock: 25, icon: '🪵', description: 'Textured natural wood perches that keep bird feet healthy.' },
  { name: 'Cozy Wooden Hiding House', category: 'Bedding & Habitat', pet_type: 'Cats & Small Pets', price: 18.99, stock: 20, icon: '🛖', description: 'Private hideaway house for anxious or resting pets.' },

  // 4. Walk, Safety & Recovery
  { name: 'Adjustable Nylon Collar', category: 'Walk, Safety & Recovery', pet_type: 'Dogs & Cats', price: 8.99, stock: 55, icon: '⭕', description: 'Soft reflective collar with quick-release buckle and D-ring.' },
  { name: 'No-Pull Breathable Mesh Harness', category: 'Walk, Safety & Recovery', pet_type: 'Dogs & Cats', price: 19.99, stock: 32, icon: '🦺', description: 'Padded chest harness distributing pressure evenly on walks.' },
  { name: 'Reflective Braided Leash (1.5m)', category: 'Walk, Safety & Recovery', pet_type: 'Dogs', price: 14.50, stock: 40, icon: '🦮', description: 'Heavy-duty leash with padded handle for comfortable daily walks.' },
  { name: 'Engravable Brass Pet ID Tag', category: 'Walk, Safety & Recovery', pet_type: 'Dogs & Cats', price: 6.99, stock: 60, icon: '🏷️', description: 'Lightweight paw-shaped ID tag for collar attachment.' },
  { name: 'Soft Recovery E-Collar (Cone)', category: 'Walk, Safety & Recovery', pet_type: 'Dogs & Cats', price: 13.99, stock: 26, icon: '🩺', description: 'Comfortable padded protective cone preventing wound licking after vet care.' },

  // 5. Litter, Waste & Hygiene
  { name: 'High-Wall Hooded Litter Box', category: 'Litter, Waste & Hygiene', pet_type: 'Cats', price: 27.99, stock: 20, icon: '📦', description: 'Spacious litter box with removable hood to minimize scatter.' },
  { name: 'Odor-Control Clumping Cat Litter (10kg)', category: 'Litter, Waste & Hygiene', pet_type: 'Cats', price: 16.99, stock: 34, icon: '🪨', description: 'Low-dust fast-clumping bentonite litter with activated charcoal.' },
  { name: 'Ergonomic Metal Litter Scoop', category: 'Litter, Waste & Hygiene', pet_type: 'Cats', price: 6.49, stock: 45, icon: '🥄', description: 'Deep-sifting aluminum scoop with comfortable grip handle.' },
  { name: 'Biodegradable Poop Bags (120 Count)', category: 'Litter, Waste & Hygiene', pet_type: 'Dogs', price: 7.99, stock: 65, icon: '🛍️', description: 'Leak-proof eco-friendly waste bags with dispenser clip.' },
  { name: 'Super-Absorbent Pee Pads (50 Pack)', category: 'Litter, Waste & Hygiene', pet_type: 'Dogs & Puppies', price: 15.99, stock: 30, icon: '🧻', description: '5-layer quick-dry training pads with leak-proof backing.' },
  { name: 'Soft Paper Absorbent Bedding (20L)', category: 'Litter, Waste & Hygiene', pet_type: 'Rabbits & Small Pets', price: 13.50, stock: 28, icon: '☁️', description: 'Dust-free recycled paper bedding for cozy small-animal habitats.' },
  { name: 'Washable Fleece Cage Liners (2-Pack)', category: 'Litter, Waste & Hygiene', pet_type: 'Rabbits & Birds', price: 17.99, stock: 24, icon: '🧺', description: 'Reusable waterproof-backed liners for clean, soft cage floors.' },

  // 6. Toys & Enrichment
  { name: 'Sisal Rope Cat Scratching Post', category: 'Toys & Enrichment', pet_type: 'Cats', price: 24.50, stock: 19, icon: '🧶', description: 'Tall sturdy sisal post with dangling pom-pom to protect furniture.' },
  { name: 'Durable Rubber Chew Toy', category: 'Toys & Enrichment', pet_type: 'Dogs', price: 10.99, stock: 42, icon: '🦴', description: 'Tough natural rubber chew toy great for teething and dental health.' },
  { name: 'Smart Interactive Puzzle Toy', category: 'Toys & Enrichment', pet_type: 'Dogs & Cats', price: 18.50, stock: 25, icon: '🧩', description: 'Treat-hiding brain game that reduces boredom and anxiety.' },
  { name: 'Natural Wooden Foraging Toy', category: 'Toys & Enrichment', pet_type: 'Birds & Rabbits', price: 11.99, stock: 27, icon: '🪵', description: 'Hanging chew & foraging puzzle encouraging natural curiosity.' },

  // 7. Grooming & Health
  { name: 'Self-Cleaning Slicker Brush', category: 'Grooming & Health', pet_type: 'Dogs & Cats', price: 12.99, stock: 36, icon: '🪥', description: 'Gentle stainless pins remove loose fur and tangles with one-click clean.' },
  { name: 'Dual-Tooth Flea & Detangling Comb', category: 'Grooming & Health', pet_type: 'Dogs & Cats', price: 6.99, stock: 40, icon: '💇', description: 'Fine and wide-spaced steel comb for smooth coat maintenance.' },
  { name: 'Safety-Stop Pet Nail Clippers', category: 'Grooming & Health', pet_type: 'All Pets', price: 9.99, stock: 33, icon: '✂️', description: 'Precision stainless blades with safety guard to prevent over-trimming.' },
  { name: 'Oatmeal Soothing Pet Shampoo (500ml)', category: 'Grooming & Health', pet_type: 'Dogs & Cats', price: 13.99, stock: 30, icon: '🧴', description: 'Hypoallergenic aloe & oatmeal formula for sensitive skin.' },
  { name: 'Pet Toothbrush & Enzymatic Toothpaste Kit', category: 'Grooming & Health', pet_type: 'Dogs & Cats', price: 10.50, stock: 28, icon: '🦷', description: 'Dual-head brush and chicken-flavored toothpaste for fresh breath.' },
  { name: 'Complete Pet First Aid Kit (35-Piece)', category: 'Grooming & Health', pet_type: 'All Pets', price: 22.99, stock: 20, icon: '🩹', description: 'Bandages, antiseptic wipes, tick remover, and emergency guide.' },
  { name: 'Bio-Enzyme Stain & Odor Cleaner (750ml)', category: 'Grooming & Health', pet_type: 'All Pets', price: 14.99, stock: 32, icon: '✨', description: 'Breaks down pet messes and odors safely around animals.' },

  // 8. Aquarium & Aquatic
  { name: 'Crystal Clear Glass Aquarium (40L)', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 59.99, stock: 10, icon: '🐠', description: 'Rimless starter glass aquarium tank for freshwater fish.' },
  { name: 'Hinged Glass Aquarium Tank Lid', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 19.99, stock: 15, icon: '🪟', description: 'Clear hinged lid reducing evaporation and keeping fish safely inside.' },
  { name: 'Quiet Hang-On Aquarium Filter', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 21.50, stock: 22, icon: '🌊', description: '3-stage mechanical, chemical, and biological tank filtration.' },
  { name: 'Submersible Adjustable Aquarium Heater (100W)', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 18.99, stock: 18, icon: '🌡️', description: 'Shatter-resistant thermostat heater for tropical fish tanks.' },
  { name: 'Digital Stick-On Tank Thermometer', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 5.99, stock: 35, icon: '📟', description: 'Accurate LCD water temperature monitor with suction cup.' },
  { name: 'Instant Water Conditioner (250ml)', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 8.99, stock: 38, icon: '🧪', description: 'Neutralizes chlorine and heavy metals to make tap water fish-safe.' },
  { name: 'Natural River Aquarium Substrate (5kg)', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 14.50, stock: 24, icon: '🪨', description: 'Pre-washed smooth river gravel ideal for plants and bottom dwellers.' },
  { name: 'Siphon Aquarium Gravel Vacuum', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 12.99, stock: 22, icon: '🧹', description: 'Easy hand-pump siphon for fast water changes and debris cleaning.' },
  { name: 'Fine-Mesh Aquarium Fish Net', category: 'Aquarium & Aquatic', pet_type: 'Fish & Aquatic', price: 4.50, stock: 45, icon: '🥅', description: 'Soft nylon mesh net safe for delicate fins during tank maintenance.' },
];

export async function ensureShopAndWorkerSeed() {
  const workerExists = await User.findOne({ role: 'worker' });
  if (!workerExists) {
    const workerPass = await bcrypt.hash('worker123', 10);
    await User.create({
      name: 'Tariq Hassan',
      email: 'worker@paws.com',
      password: workerPass,
      role: 'worker',
      age: 25,
      gender: 'Male',
    });
    console.log('[MongoDB] Seeded Pet Shop Worker account: worker@paws.com');
  }

  const productCount = await ShopProduct.countDocuments();
  if (productCount === 0) {
    await ShopProduct.insertMany(DEMO_SHOP_PRODUCTS);
    console.log(`[MongoDB] Seeded ${DEMO_SHOP_PRODUCTS.length} Pet Shop products across all categories.`);
  }
}
