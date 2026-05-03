require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');
const User     = require('./models/User');
const Recipe   = require('./models/Recipe');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/recipe_platform';

const categories = [
  { name: 'Breakfast',   icon: '🍳', color: '#F4A261', description: 'Morning meals to start your day' },
  { name: 'Lunch',       icon: '🥗', color: '#2A9D8F', description: 'Midday meals and salads' },
  { name: 'Dinner',      icon: '🍽️', color: '#E76F51', description: 'Evening meals and main courses' },
  { name: 'Desserts',    icon: '🍰', color: '#E9C46A', description: 'Sweet treats and baked goods' },
  { name: 'Soups',       icon: '🍲', color: '#264653', description: 'Warming soups and stews' },
  { name: 'Snacks',      icon: '🥨', color: '#A8DADC', description: 'Light bites and appetizers' },
  { name: 'Beverages',   icon: '🍹', color: '#457B9D', description: 'Drinks and smoothies' },
  { name: 'Vegan',       icon: '🌱', color: '#6A994E', description: 'Plant-based recipes' },
];

const users = [
  {
    _id: new mongoose.Types.ObjectId('000000000000000000000001'),
    username: 'chef_maria',
    email: 'maria@dishcraft.io',
    displayName: 'Chef Maria',
    bio: 'Professional chef with 15 years of experience. Passionate about Italian cuisine.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maria',
  },
  {
    _id: new mongoose.Types.ObjectId('000000000000000000000002'),
    username: 'home_cook_raj',
    email: 'raj@dishcraft.io',
    displayName: 'Raj K.',
    bio: 'Home cook exploring the flavors of India and beyond.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=raj',
  },
  {
    _id: new mongoose.Types.ObjectId('000000000000000000000003'),
    username: 'pastry_sophie',
    email: 'sophie@dishcraft.io',
    displayName: 'Sophie Bakes',
    bio: 'Pastry enthusiast. Every dessert is a little piece of art.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sophie',
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing
  await Promise.all([Category.deleteMany({}), User.deleteMany({}), Recipe.deleteMany({})]);
  console.log('🧹 Cleared existing data');

  // Seed categories
  const cats = await Category.insertMany(categories);
  console.log(`📁 Created ${cats.length} categories`);
  const catMap = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  // Seed users
  await User.insertMany(users);
  console.log(`👤 Created ${users.length} users`);

  // Seed recipes
  const recipes = [
    {
      title: 'Classic Spaghetti Carbonara',
      description: 'A timeless Roman pasta dish with eggs, Pecorino Romano, guanciale, and black pepper. Creamy without a drop of cream.',
      author: users[0]._id,
      category: catMap['Dinner'],
      cuisine: 'Italian',
      difficulty: 'Medium',
      prepTime: 10, cookTime: 20, servings: 4,
      ingredients: [
        { name: 'Spaghetti',       quantity: '400', unit: 'g' },
        { name: 'Guanciale',       quantity: '200', unit: 'g', notes: 'or pancetta' },
        { name: 'Egg yolks',       quantity: '4',   unit: '' },
        { name: 'Whole egg',       quantity: '1',   unit: '' },
        { name: 'Pecorino Romano', quantity: '100', unit: 'g', notes: 'finely grated' },
        { name: 'Black pepper',    quantity: '2',   unit: 'tsp', notes: 'freshly ground' },
        { name: 'Salt',            quantity: '1',   unit: 'tbsp', notes: 'for pasta water' },
      ],
      steps: [
        { order: 1, instruction: 'Bring a large pot of salted water to boil. Cook spaghetti until al dente.', duration: 10 },
        { order: 2, instruction: 'Cut guanciale into cubes and render in a cold pan over medium heat until crispy.', duration: 8 },
        { order: 3, instruction: 'Whisk egg yolks, whole egg, and Pecorino Romano in a bowl. Season with black pepper.', duration: 2 },
        { order: 4, instruction: 'Reserve 1 cup pasta water. Drain pasta and add to guanciale pan off heat.', duration: 1 },
        { order: 5, instruction: 'Add egg mixture and splash of pasta water, tossing rapidly to create a creamy sauce. Serve immediately.', duration: 2, tip: 'Work quickly off heat to avoid scrambling the eggs.' },
      ],
      nutrition: { calories: 620, protein: 28, carbohydrates: 72, fat: 24, fiber: 3, sugar: 2 },
      tags: ['pasta', 'italian', 'quick', 'comfort-food'],
      images: ['https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800'],
      dietaryInfo: { isVegan: false, isVegetarian: false, isGlutenFree: false },
      avgRating: 4.8, ratingCount: 234, viewCount: 4521, isFeatured: true,
    },
    {
      title: 'Butter Chicken (Murgh Makhani)',
      description: 'The iconic Indian curry with tender chicken in a rich, velvety tomato-butter sauce. Perfect with naan or basmati rice.',
      author: users[1]._id,
      category: catMap['Dinner'],
      cuisine: 'Indian',
      difficulty: 'Medium',
      prepTime: 20, cookTime: 35, servings: 4,
      ingredients: [
        { name: 'Chicken thighs', quantity: '800', unit: 'g', notes: 'boneless, cubed' },
        { name: 'Plain yogurt',   quantity: '200', unit: 'g' },
        { name: 'Butter',         quantity: '4',   unit: 'tbsp' },
        { name: 'Heavy cream',    quantity: '150', unit: 'ml' },
        { name: 'Tomato puree',   quantity: '400', unit: 'g' },
        { name: 'Garam masala',   quantity: '2',   unit: 'tsp' },
        { name: 'Cumin',          quantity: '1',   unit: 'tsp' },
        { name: 'Kashmiri chili', quantity: '1',   unit: 'tsp' },
        { name: 'Ginger garlic paste', quantity: '2', unit: 'tbsp' },
        { name: 'Fenugreek leaves', quantity: '1', unit: 'tsp', notes: 'dried, kasuri methi' },
      ],
      steps: [
        { order: 1, instruction: 'Marinate chicken in yogurt, ginger-garlic paste, and spices for at least 1 hour.', duration: 60, tip: 'Overnight marination gives the best flavor.' },
        { order: 2, instruction: 'Grill or pan-fry chicken until slightly charred. Set aside.', duration: 10 },
        { order: 3, instruction: 'Melt butter and sauté onions until golden. Add ginger-garlic paste and cook 2 min.', duration: 8 },
        { order: 4, instruction: 'Add tomato puree and spices. Simmer on low heat for 15 minutes until oil separates.', duration: 15 },
        { order: 5, instruction: 'Add chicken, cream, and kasuri methi. Simmer 10 minutes. Adjust seasoning.', duration: 10 },
      ],
      nutrition: { calories: 520, protein: 42, carbohydrates: 18, fat: 32, fiber: 3, sugar: 8 },
      tags: ['indian', 'curry', 'chicken', 'creamy'],
      images: ['https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800'],
      dietaryInfo: { isGlutenFree: true },
      avgRating: 4.9, ratingCount: 412, viewCount: 8203, isFeatured: true,
    },
    {
      title: 'Avocado Toast with Poached Eggs',
      description: 'Elevated avocado toast with perfectly poached eggs, chili flakes, and microgreens on sourdough.',
      author: users[0]._id,
      category: catMap['Breakfast'],
      cuisine: 'American',
      difficulty: 'Easy',
      prepTime: 5, cookTime: 10, servings: 2,
      ingredients: [
        { name: 'Sourdough bread',  quantity: '2',  unit: 'slices' },
        { name: 'Ripe avocado',     quantity: '1',  unit: 'large' },
        { name: 'Eggs',             quantity: '2',  unit: '' },
        { name: 'Lemon juice',      quantity: '1',  unit: 'tbsp' },
        { name: 'Chili flakes',     quantity: '0.5', unit: 'tsp' },
        { name: 'Microgreens',      quantity: '1',  unit: 'handful' },
        { name: 'Salt & pepper',    quantity: '1',  unit: 'pinch' },
        { name: 'White vinegar',    quantity: '1',  unit: 'tbsp', notes: 'for poaching' },
      ],
      steps: [
        { order: 1, instruction: 'Toast sourdough until golden and crispy.' },
        { order: 2, instruction: 'Mash avocado with lemon juice, salt, and pepper.', tip: 'Leave some chunks for texture.' },
        { order: 3, instruction: 'Bring water to a gentle simmer, add vinegar. Crack egg into a ramekin and swirl water before adding.', duration: 3 },
        { order: 4, instruction: 'Poach egg for 3 minutes for runny yolk. Remove with slotted spoon.', duration: 3 },
        { order: 5, instruction: 'Spread avocado on toast, top with poached egg, microgreens, and chili flakes.' },
      ],
      nutrition: { calories: 380, protein: 14, carbohydrates: 32, fat: 22, fiber: 8, sugar: 2 },
      tags: ['breakfast', 'healthy', 'quick', 'vegetarian'],
      images: ['https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=800'],
      dietaryInfo: { isVegetarian: true, isDairyFree: true },
      avgRating: 4.5, ratingCount: 89, viewCount: 2103, isFeatured: true,
    },
    {
      title: 'Chocolate Lava Cake',
      description: 'Decadent individual molten chocolate cakes with a warm, flowing center. Ready in under 30 minutes.',
      author: users[2]._id,
      category: catMap['Desserts'],
      cuisine: 'French',
      difficulty: 'Medium',
      prepTime: 15, cookTime: 12, servings: 4,
      ingredients: [
        { name: 'Dark chocolate 70%', quantity: '170', unit: 'g' },
        { name: 'Butter',             quantity: '115', unit: 'g' },
        { name: 'Eggs',               quantity: '2',   unit: '' },
        { name: 'Egg yolks',          quantity: '2',   unit: '' },
        { name: 'Caster sugar',       quantity: '60',  unit: 'g' },
        { name: 'Plain flour',        quantity: '30',  unit: 'g' },
        { name: 'Cocoa powder',       quantity: '1',   unit: 'tbsp', notes: 'for dusting' },
      ],
      steps: [
        { order: 1, instruction: 'Preheat oven to 220°C (425°F). Grease four ramekins and dust with cocoa powder.' },
        { order: 2, instruction: 'Melt chocolate and butter together in a bain-marie. Stir until smooth. Cool slightly.', duration: 5 },
        { order: 3, instruction: 'Whisk eggs, yolks, and sugar until pale and thick, about 3 minutes.', duration: 3 },
        { order: 4, instruction: 'Fold chocolate mixture into eggs, then fold in flour until just combined.' },
        { order: 5, instruction: 'Divide into ramekins and bake 10-12 minutes until edges are set but centre jiggles.', duration: 12, tip: 'Under-bake slightly for maximum lava effect.' },
        { order: 6, instruction: 'Rest 1 minute, run knife around edges, and invert onto plates. Serve immediately.' },
      ],
      nutrition: { calories: 510, protein: 8, carbohydrates: 45, fat: 34, fiber: 3, sugar: 38 },
      tags: ['dessert', 'chocolate', 'french', 'indulgent'],
      images: ['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800'],
      dietaryInfo: { isVegetarian: true },
      avgRating: 4.9, ratingCount: 321, viewCount: 6540, isFeatured: true,
    },
    {
      title: 'Vegan Chickpea Tikka Masala',
      description: 'A rich, fragrant plant-based take on the classic tikka masala, packed with protein-rich chickpeas.',
      author: users[1]._id,
      category: catMap['Vegan'],
      cuisine: 'Indian',
      difficulty: 'Easy',
      prepTime: 10, cookTime: 25, servings: 4,
      ingredients: [
        { name: 'Chickpeas (canned)', quantity: '800', unit: 'g', notes: 'drained' },
        { name: 'Coconut cream',      quantity: '400', unit: 'ml' },
        { name: 'Crushed tomatoes',   quantity: '400', unit: 'g' },
        { name: 'Onion',              quantity: '1',   unit: 'large' },
        { name: 'Garlic cloves',      quantity: '4',   unit: '' },
        { name: 'Fresh ginger',       quantity: '2',   unit: 'cm' },
        { name: 'Tikka masala paste', quantity: '3',   unit: 'tbsp' },
        { name: 'Spinach',            quantity: '100', unit: 'g', notes: 'fresh' },
      ],
      steps: [
        { order: 1, instruction: 'Sauté diced onion in oil until soft and golden, about 8 minutes.', duration: 8 },
        { order: 2, instruction: 'Add minced garlic, grated ginger, and tikka masala paste. Cook 2 minutes.', duration: 2 },
        { order: 3, instruction: 'Add crushed tomatoes and simmer 10 minutes, stirring occasionally.', duration: 10 },
        { order: 4, instruction: 'Add chickpeas and coconut cream. Simmer 10 minutes until thickened.', duration: 10 },
        { order: 5, instruction: 'Stir in spinach until wilted. Serve with basmati rice or naan.', tip: 'Squeeze lemon juice to finish for brightness.' },
      ],
      nutrition: { calories: 420, protein: 16, carbohydrates: 48, fat: 20, fiber: 12, sugar: 8 },
      tags: ['vegan', 'indian', 'chickpeas', 'plant-based', 'gluten-free'],
      images: ['https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800'],
      dietaryInfo: { isVegan: true, isVegetarian: true, isGlutenFree: true, isDairyFree: true },
      avgRating: 4.7, ratingCount: 178, viewCount: 3210,
    },
    {
      title: 'French Onion Soup',
      description: 'The ultimate comfort soup with deeply caramelized onions, rich beef broth, topped with crusty bread and bubbling Gruyère.',
      author: users[0]._id,
      category: catMap['Soups'],
      cuisine: 'French',
      difficulty: 'Medium',
      prepTime: 15, cookTime: 75, servings: 6,
      ingredients: [
        { name: 'Yellow onions',    quantity: '1.5', unit: 'kg', notes: 'thinly sliced' },
        { name: 'Butter',           quantity: '4',   unit: 'tbsp' },
        { name: 'Dry white wine',   quantity: '200', unit: 'ml' },
        { name: 'Beef stock',       quantity: '1.5', unit: 'l' },
        { name: 'Baguette slices',  quantity: '6',   unit: '' },
        { name: 'Gruyère cheese',   quantity: '200', unit: 'g', notes: 'grated' },
        { name: 'Fresh thyme',      quantity: '4',   unit: 'sprigs' },
        { name: 'Bay leaves',       quantity: '2',   unit: '' },
      ],
      steps: [
        { order: 1, instruction: 'Melt butter in a heavy-bottomed pot. Add onions and cook on low heat, stirring every 10 minutes.', duration: 45, tip: 'Patience is key — properly caramelized onions take 40-60 minutes.' },
        { order: 2, instruction: 'Add wine, thyme, and bay leaves. Cook until wine is reduced by half.', duration: 5 },
        { order: 3, instruction: 'Add beef stock and simmer 20 minutes. Season generously with salt and pepper.', duration: 20 },
        { order: 4, instruction: 'Ladle soup into oven-safe bowls. Top with baguette slices and pile on Gruyère.' },
        { order: 5, instruction: 'Broil under grill for 3-4 minutes until cheese is bubbling and golden.', duration: 4 },
      ],
      nutrition: { calories: 380, protein: 18, carbohydrates: 32, fat: 20, fiber: 4, sugar: 12 },
      tags: ['french', 'soup', 'comfort-food', 'winter', 'cheese'],
      images: ['https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800'],
      dietaryInfo: { isVegetarian: false },
      avgRating: 4.8, ratingCount: 143, viewCount: 2890, isFeatured: true,
    },
    {
      title: 'Banana Oat Smoothie Bowl',
      description: 'A thick, nutritious smoothie bowl packed with bananas and oats, topped with fresh fruit and granola.',
      author: users[2]._id,
      category: catMap['Breakfast'],
      cuisine: 'American',
      difficulty: 'Easy',
      prepTime: 10, cookTime: 0, servings: 2,
      ingredients: [
        { name: 'Frozen bananas',    quantity: '3',   unit: '' },
        { name: 'Rolled oats',       quantity: '60',  unit: 'g' },
        { name: 'Almond milk',       quantity: '120', unit: 'ml' },
        { name: 'Peanut butter',     quantity: '2',   unit: 'tbsp' },
        { name: 'Fresh berries',     quantity: '150', unit: 'g', notes: 'for topping' },
        { name: 'Granola',           quantity: '60',  unit: 'g', notes: 'for topping' },
        { name: 'Chia seeds',        quantity: '1',   unit: 'tbsp' },
        { name: 'Honey',             quantity: '1',   unit: 'tbsp' },
      ],
      steps: [
        { order: 1, instruction: 'Blend frozen bananas, oats, almond milk, and peanut butter until thick and smooth.', duration: 2, tip: 'Add milk gradually — the thicker the better.' },
        { order: 2, instruction: 'Pour into bowls and arrange toppings: berries, granola, chia seeds, and a drizzle of honey.' },
      ],
      nutrition: { calories: 420, protein: 12, carbohydrates: 68, fat: 12, fiber: 10, sugar: 28 },
      tags: ['breakfast', 'healthy', 'vegan', 'smoothie', 'quick'],
      images: ['https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=800'],
      dietaryInfo: { isVegan: true, isVegetarian: true, isGlutenFree: false, isDairyFree: true },
      avgRating: 4.3, ratingCount: 67, viewCount: 1240,
    },
    {
      title: 'Crispy Baked Chicken Wings',
      description: 'Incredibly crispy oven-baked wings without deep frying. Perfect game-day snack with your choice of sauce.',
      author: users[0]._id,
      category: catMap['Snacks'],
      cuisine: 'American',
      difficulty: 'Easy',
      prepTime: 10, cookTime: 50, servings: 4,
      ingredients: [
        { name: 'Chicken wings',     quantity: '1.2', unit: 'kg' },
        { name: 'Baking powder',     quantity: '1',   unit: 'tbsp', notes: 'aluminium-free' },
        { name: 'Garlic powder',     quantity: '1',   unit: 'tsp' },
        { name: 'Smoked paprika',    quantity: '1',   unit: 'tsp' },
        { name: 'Salt',              quantity: '1',   unit: 'tsp' },
        { name: 'Hot sauce',         quantity: '3',   unit: 'tbsp', notes: 'Frank\'s or similar' },
        { name: 'Butter',            quantity: '2',   unit: 'tbsp' },
      ],
      steps: [
        { order: 1, instruction: 'Pat wings completely dry with paper towels. This is the most important step for crispiness.', tip: 'Dry brine in the fridge uncovered overnight for best results.' },
        { order: 2, instruction: 'Toss wings with baking powder, garlic powder, paprika, and salt. Let sit 30 minutes.', duration: 30 },
        { order: 3, instruction: 'Place on a wire rack over a baking sheet. Bake at 220°C for 20 minutes.', duration: 20 },
        { order: 4, instruction: 'Flip and bake another 25-30 minutes until deeply golden and crispy.', duration: 30 },
        { order: 5, instruction: 'Toss hot wings in melted butter and hot sauce. Serve immediately.' },
      ],
      nutrition: { calories: 480, protein: 38, carbohydrates: 4, fat: 34, fiber: 0, sugar: 1 },
      tags: ['chicken', 'snack', 'game-day', 'crispy', 'keto'],
      images: ['https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800'],
      dietaryInfo: { isGlutenFree: true, isKeto: true },
      avgRating: 4.7, ratingCount: 198, viewCount: 5102,
    },
  ];

  for (const recipeData of recipes) {
    const recipe = new Recipe(recipeData);
    recipe.totalTime = recipe.prepTime + recipe.cookTime;
    await recipe.save();
  }
  console.log(`🍽️  Created ${recipes.length} recipes`);

  // Update category recipe counts
  for (const cat of cats) {
    const count = await Recipe.countDocuments({ category: cat._id });
    await Category.findByIdAndUpdate(cat._id, { recipeCount: count });
  }
  console.log('📊 Updated category counts');

  console.log('\n✨ Seed complete! You can now start the server.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
