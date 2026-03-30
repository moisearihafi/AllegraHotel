require('dotenv').config();
const { execute } = require('./db-postgres');

const menuItems = [
  // MEATS & NIBITS
  { name: 'Nyamacoma', category: 'Meats & Nibits', price: 12000, description: 'Grilled meat specialty', imageUrl: '/images/dishes/nyamacoma.png' },
  { name: 'Umushishito', category: 'Meats & Nibits', price: 2500, description: 'Traditional snack' },
  { name: 'Ururimi', category: 'Meats & Nibits', price: 2500, description: 'Beef tongue' },
  { name: 'Ikidali', category: 'Meats & Nibits', price: 15000, description: 'Platter specialty' },
  { name: 'Chicken Soup', category: 'Meats & Nibits', price: 7000, description: 'Warm chicken broth' },
  { name: 'Fish Soup', category: 'Meats & Nibits', price: 7000, description: 'Fresh fish soup' },
  { name: 'Vegetable Soup', category: 'Meats & Nibits', price: 6000, description: 'Mixed veg soup' },
  { name: 'Sambusa', category: 'Meats & Nibits', price: 1000, description: 'Savory pastry' },
  { name: 'Names', category: 'Meats & Nibits', price: 5000, description: 'Local delicacy' },
  { name: 'Umusokoro', category: 'Meats & Nibits', price: 12000, description: 'Bone marrow dish' },
  { name: 'Imboga', category: 'Meats & Nibits', price: 5000, description: 'Traditional greens' },
  { name: 'PuciPuci (Meat)', category: 'Meats & Nibits', price: 17000, description: 'Signature meat dish' },
  { name: 'Igiti', category: 'Meats & Nibits', price: 2500, description: 'Local snack' },

  // WRAPS & BURGERS
  { name: 'Chicken Wrap', category: 'Wraps & Burgers', price: 8000, description: 'Grilled chicken in wrap' },
  { name: 'Beef Wrap', category: 'Wraps & Burgers', price: 8000, description: 'Savory beef in wrap' },
  { name: 'Beef Burger', category: 'Wraps & Burgers', price: 8000, description: 'Juicy beef burger with fries', imageUrl: '/images/dishes/beef_burger.png' },

  // BROCHETTES
  { name: 'Goat Brochette', category: 'Brochettes', price: 1500, description: 'Tender goat skewer' },
  { name: 'Zingalo Brochette', category: 'Brochettes', price: 3000, description: 'Special zingalo skewer' },
  { name: 'Beef Brochette', category: 'Brochettes', price: 3000, description: 'Classic beef skewer' },
  { name: 'Chicken Brochette', category: 'Brochettes', price: 3500, description: 'Grilled chicken skewer' },
  { name: 'Fish Brochette', category: 'Brochettes', price: 3500, description: 'Grilled fish skewer' },
  { name: 'Mixed Brochette Plate', category: 'Brochettes', price: 10000, description: 'Assorted skewers' },

  // SPECIAL DISHES
  { name: 'Pomme Saute', category: 'Special Dishes', price: 3000, description: 'Sauteed potatoes' },
  { name: 'Gisangani', category: 'Special Dishes', price: 5000, description: 'Traditional favorite' },
  { name: 'Special Beef', category: 'Special Dishes', price: 7000, description: 'Signature beef dish', imageUrl: '/images/dishes/special_beef.png' },
  { name: 'Grilled Salmon', category: 'Special Dishes', price: 15000, description: 'Fresh salmon with asparagus', imageUrl: '/images/dishes/grilled_salmon.png' },
  { name: 'Chicken Prussep', category: 'Special Dishes', price: 12000, description: 'Gourmet chicken' },
  { name: 'Ubugari + Beef', category: 'Special Dishes', price: 5000, description: 'Ubugari with beef' },
  { name: 'Ubugari + Fish', category: 'Special Dishes', price: 10000, description: 'Ubugari with fish' },
  { name: 'Beef Sizzling Rice', category: 'Special Dishes', price: 20000, description: 'Hot sizzling beef rice' },
  { name: 'Fish Sizzling Rice', category: 'Special Dishes', price: 20000, description: 'Hot sizzling fish rice' },
  { name: 'Chicken Salomo', category: 'Special Dishes', price: 20000, description: 'Specialty chicken salomo' },
  { name: 'Igisafuriya Beef', category: 'Special Dishes', price: 20000, description: 'Pot-cooked beef' },
  { name: 'Fish Coma', category: 'Special Dishes', price: 15000, description: 'Grilled fish special' },
  { name: 'Chicken Coma', category: 'Special Dishes', price: 18000, description: 'Grilled chicken special' },
  { name: 'PuciPuci (Special)', category: 'Special Dishes', price: 3500, description: 'Spicy snack' },
  { name: 'Sitepu', category: 'Special Dishes', price: 5000, description: 'Traditional step' },

  // SOUPS & SALADS
  { name: 'Salade', category: 'Soups & Salads', price: 2000, description: 'Fresh house salad' },
  { name: 'Gacumbari', category: 'Soups & Salads', price: 2000, description: 'Fresh tomato & onion' },
  { name: 'Umunyigi', category: 'Soups & Salads', price: 6000, description: 'Specialty soup' },
  { name: 'Chicken Wing', category: 'Soups & Salads', price: 7000, description: 'Grilled wings' },
  { name: 'Chicken Egg', category: 'Soups & Salads', price: 7000, description: 'Egg specialty' },
  { name: 'Boilo Beef', category: 'Soups & Salads', price: 5000, description: 'Boiled beef' },
  { name: 'Boilo Pish', category: 'Soups & Salads', price: 10000, description: 'Boiled fish' },
  { name: 'Boilo Chicken', category: 'Soups & Salads', price: 7000, description: 'Boiled chicken' },
  { name: 'Agatogo Chicken', category: 'Soups & Salads', price: 7000, description: 'Chicken agatogo' },
  { name: 'Asusa', category: 'Soups & Salads', price: 8000, description: 'Spicy broth' },

  // BREAKFAST
  { name: 'African Tea', category: 'Breakfast', price: 2000, description: 'Traditional spiced tea' },
  { name: 'Ginger Tea', category: 'Breakfast', price: 2000, description: 'Fresh ginger tea' },
  { name: 'Lemon Tea', category: 'Breakfast', price: 3000, description: 'Fresh lemon tea' },
  { name: 'Black Tea', category: 'Breakfast', price: 2000, description: 'Classic black tea' },
  { name: 'Hot Milk', category: 'Breakfast', price: 2000, description: 'Warm fresh milk' },
  { name: 'Spice Tea', category: 'Breakfast', price: 3500, description: 'Assorted spices tea' },
  { name: 'Omelette', category: 'Breakfast', price: 3500, description: 'Classic plain omelette' },
  { name: 'Special Omelette', category: 'Breakfast', price: 5000, description: 'Omelette with veg & cheese' },
  { name: 'Vegetable Omelette', category: 'Breakfast', price: 6000, description: 'Healthy veg omelette' },
  { name: 'Breakfast Boilo Beef', category: 'Breakfast', price: 5000, description: 'Tender boiled beef' },
  { name: 'Breakfast Boilo Fish', category: 'Breakfast', price: 10000, description: 'Fresh boiled fish' },
  { name: 'Breakfast Boilo Chicken', category: 'Breakfast', price: 7000, description: 'Tender boiled chicken' },
  { name: 'Agatogo Beef', category: 'Breakfast', price: 5000, description: 'Beef agatogo' },
  { name: 'Breakfast Asusa', category: 'Breakfast', price: 8000, description: 'Morning asusa' },

  // BEERS
  { name: 'B. Mutzig', category: 'Beers', price: 2500, description: 'Large Mutzig' },
  { name: 'P. Mutzig', category: 'Beers', price: 1500, description: 'Small Mutzig' },
  { name: 'Amstel', category: 'Beers', price: 1800, description: 'Classic Amstel' },
  { name: 'Heineken', category: 'Beers', price: 2000, description: 'Premium Heineken' },
  { name: 'Primus', category: 'Beers', price: 2000, description: 'Classic Primus' },
  { name: 'Knowless', category: 'Beers', price: 1500, description: 'Local favorite' },
  { name: 'Turbo King', category: 'Beers', price: 1500, description: 'Turbo King beer' },
  { name: 'B. Skoll', category: 'Beers', price: 2000, description: 'Large Skol' },
  { name: 'P. Skoll', category: 'Beers', price: 1400, description: 'Small Skol' },
  { name: 'Skol Lager', category: 'Beers', price: 1500, description: 'Skol Lager' },
  { name: 'Skol Silver', category: 'Beers', price: 1500, description: 'Skol Silver' },
  { name: 'Legend', category: 'Beers', price: 1500, description: 'Legend beer' },
  { name: 'Skol Gatanu', category: 'Beers', price: 1600, description: 'Skol Gatanu' },
  { name: 'H. Virunga', category: 'Beers', price: 1700, description: 'Virunga Gold' },
  { name: 'Exo', category: 'Beers', price: 3500, description: 'Exotic beer' },
  { name: 'Leffe', category: 'Beers', price: 4000, description: 'Premium Leffe' },
  { name: 'Guarana', category: 'Beers', price: 3500, description: 'Guarana flavored' },
  { name: 'Heineken 0%', category: 'Beers', price: 2500, description: 'Non-alcoholic Heineken' },
  { name: 'Safari', category: 'Beers', price: 15000, description: 'Extra Large Safari' },
  { name: 'Panache', category: 'Beers', price: 1500, description: 'Refreshing Panache' },
  { name: 'Smirnoff Ice', category: 'Beers', price: 2500, description: 'Ready to drink' },
  { name: 'Savana', category: 'Beers', price: 2000, description: 'Cider selection' },
  { name: 'Tusker', category: 'Beers', price: 2500, description: 'East African Tusker' },
  { name: 'Guinness', category: 'Beers', price: 2500, description: 'Classic Stout' },
  { name: 'Brock', category: 'Beers', price: 3000, description: 'Brock beer' },

  // SOFT DRINKS
  { name: 'P. Fanta', category: 'Soft Drinks', price: 1200, description: 'Small Fanta' },
  { name: 'B. Fanta', category: 'Soft Drinks', price: 1500, description: 'Large Fanta' },
  { name: 'Panache Soft', category: 'Soft Drinks', price: 1000, description: 'Soft Panache' },
  { name: 'B. Water', category: 'Soft Drinks', price: 1500, description: 'Large Water' },
  { name: 'S. Water', category: 'Soft Drinks', price: 1000, description: 'Small Water' },
  { name: 'Red Bull', category: 'Soft Drinks', price: 4000, description: 'Energy drink' },
  { name: 'Juice', category: 'Soft Drinks', price: 1300, description: 'Freshly served juice', imageUrl: '/images/dishes/fruit_juice.png' },
  { name: 'Fanta Plastic', category: 'Soft Drinks', price: 1300, description: 'Bottle Fanta' },
  { name: 'Energy', category: 'Soft Drinks', price: 800, description: 'Energy boost' },

  // LIQUORS
  { name: 'P. Konyagi', category: 'Liquors', price: 3000, description: 'Small Konyagi' },
  { name: 'H. Konyagi', category: 'Liquors', price: 7000, description: 'Medium Konyagi' },
  { name: 'B. Konyagi', category: 'Liquors', price: 10000, description: 'Large Konyagi' },
  { name: '4 Cousins Sweet', category: 'Liquors', price: 3000, description: 'Sweet wine' },
  { name: 'Drostdy Hof (S)', category: 'Liquors', price: 10000, description: 'Select wine' },
  { name: 'Red Label', category: 'Liquors', price: 40000, description: 'Premium Scotch' },
  { name: 'Jack Daniel', category: 'Liquors', price: 150000, description: 'Whiskey selection' },
  { name: 'Hennessy', category: 'Liquors', price: 200000, description: 'Cognac selection' }
];

async function seedData() {
  try {
    console.log('Clearing existing menu items...');
    await execute('DELETE FROM menu_items');
    
    console.log('Seeding new menu items...');
    for (const item of menuItems) {
      await execute(
        'INSERT INTO menu_items (name, category, price, description, imageUrl) VALUES (@name, @category, @price, @description, @imageUrl)',
        { 
          name: item.name, 
          category: item.category, 
          price: item.price, 
          description: item.description || null, 
          imageUrl: item.imageUrl || null 
        }
      );
    }
    console.log('✅ Successfully seeded', menuItems.length, 'items!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding menu:', error.message);
    process.exit(1);
  }
}

seedData();
