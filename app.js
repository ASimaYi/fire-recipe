/* =========================================================
   FIRERECIPE — APPLE LIQUID GLASS JAVASCRIPT ENGINE (v6)
   Features:
   - Snappy 1-Second Logo Intro Reveal (auto-enters)
   - Zero-Emoji Liquid Glass SVG Icons Everywhere
   - World Cookbook Auto-Fill (TheMealDB Free Global Library)
   - Smart Searchable Ingredient Dropdown (Core Nutrition DB + 570+ Global Ingredients)
   - Automatic Per-Serving Nutrition Calculator (kcal, Protein, Fat, Carbs, Sugar)
   - Metric Auto-Scaling (g, kg, ml, L) + Settings + PDF & JSON Export
   ========================================================= */

const STORAGE_KEY = "fireRecipe_cookbook_v4";
const VIEW_MODE_KEY = "fireRecipe_viewMode_v1";
const SETTINGS_KEY = "fireRecipe_settings_v1";
const DEFAULT_COVER = "assets/default-dish.svg";

/* ---------------------------------------------------------
   0. CLEAN APPLE-STYLE SVG ICONS (Zero Emojis on Buttons!)
   --------------------------------------------------------- */
const ICONS = {
  heartOutline: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
  heartFilled: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>`,
  timer: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="2" x2="14" y2="2"></line><line x1="12" y1="14" x2="15" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>`,
  bolt: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
  flame: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`,
  edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>`,
  close: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  share: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>`
};

/* ---------------------------------------------------------
   1. BUILT-IN METRIC NUTRITION DATABASE (per 100 g or 100 ml)
   Powers instant Smart Ingredient Search & Auto-Nutrition!
   --------------------------------------------------------- */
const INGREDIENT_NUTRITION_DB = [
  // Proteins
  { name: "Chicken Breast", category: "Protein", kcal: 165, protein: 31, fat: 3.6, carbs: 0, sugar: 0, pcsWeight: 180 },
  { name: "Chicken Thigh", category: "Protein", kcal: 209, protein: 26, fat: 11, carbs: 0, sugar: 0, pcsWeight: 130 },
  { name: "Salmon Fillet", category: "Seafood", kcal: 208, protein: 20, fat: 13, carbs: 0, sugar: 0, pcsWeight: 180 },
  { name: "Shrimp / Prawns", category: "Seafood", kcal: 99, protein: 24, fat: 0.3, carbs: 0.2, sugar: 0, pcsWeight: 15 },
  { name: "Tuna", category: "Seafood", kcal: 132, protein: 28, fat: 1.3, carbs: 0, sugar: 0 },
  { name: "Beef Steak", category: "Protein", kcal: 250, protein: 26, fat: 15, carbs: 0, sugar: 0 },
  { name: "Ground Beef", category: "Protein", kcal: 254, protein: 17, fat: 20, carbs: 0, sugar: 0 },
  { name: "Pork Tenderloin", category: "Protein", kcal: 143, protein: 26, fat: 3.5, carbs: 0, sugar: 0 },
  { name: "Pork Belly", category: "Protein", kcal: 518, protein: 9.3, fat: 53, carbs: 0, sugar: 0 },
  { name: "Bacon", category: "Protein", kcal: 417, protein: 12, fat: 40, carbs: 1.4, sugar: 0, pcsWeight: 20 },
  { name: "Firm Tofu", category: "Plant Protein", kcal: 144, protein: 17, fat: 8.7, carbs: 2.8, sugar: 0.6 },
  { name: "Whole Egg", category: "Protein", kcal: 143, protein: 12.6, fat: 9.5, carbs: 0.7, sugar: 0.4, pcsWeight: 50 },
  { name: "Egg Yolk", category: "Protein", kcal: 322, protein: 15.9, fat: 26.5, carbs: 3.6, sugar: 0.6, pcsWeight: 18 },

  // Dairy & Alternatives
  { name: "Unsalted Butter", category: "Dairy", kcal: 717, protein: 0.9, fat: 81, carbs: 0.1, sugar: 0.1 },
  { name: "Heavy Whipping Cream", category: "Dairy", kcal: 340, protein: 2.1, fat: 36, carbs: 2.8, sugar: 2.8 },
  { name: "Whole Milk", category: "Dairy", kcal: 61, protein: 3.2, fat: 3.3, carbs: 4.8, sugar: 5.0 },
  { name: "Buttermilk", category: "Dairy", kcal: 40, protein: 3.3, fat: 0.9, carbs: 4.8, sugar: 4.8 },
  { name: "Greek Yogurt", category: "Dairy", kcal: 97, protein: 9, fat: 5, carbs: 3.9, sugar: 3.6 },
  { name: "Parmesan Cheese", category: "Dairy", kcal: 431, protein: 38, fat: 29, carbs: 4.1, sugar: 0.9 },
  { name: "Cheddar Cheese", category: "Dairy", kcal: 403, protein: 25, fat: 33, carbs: 1.3, sugar: 0.5 },
  { name: "Mozzarella Cheese", category: "Dairy", kcal: 280, protein: 28, fat: 17, carbs: 3.1, sugar: 1.0 },
  { name: "Cream Cheese", category: "Dairy", kcal: 342, protein: 6.2, fat: 34, carbs: 4.1, sugar: 3.2 },
  { name: "Coconut Milk", category: "Plant Dairy", kcal: 197, protein: 2.0, fat: 21, carbs: 2.8, sugar: 1.8 },

  // Grains, Pasta & Baking
  { name: "All-Purpose Wheat Flour", category: "Baking", kcal: 364, protein: 10.3, fat: 1.0, carbs: 76, sugar: 0.3 },
  { name: "White Rice (uncooked)", category: "Grains", kcal: 365, protein: 7.1, fat: 0.7, carbs: 80, sugar: 0.1 },
  { name: "Jasmine Rice (cooked)", category: "Grains", kcal: 130, protein: 2.7, fat: 0.3, carbs: 28, sugar: 0.1 },
  { name: "Spaghetti / Pasta (dry)", category: "Grains", kcal: 371, protein: 13, fat: 1.5, carbs: 75, sugar: 2.7 },
  { name: "Rice Noodles", category: "Grains", kcal: 364, protein: 5.9, fat: 0.6, carbs: 80, sugar: 0.5 },
  { name: "Rolled Oats", category: "Grains", kcal: 389, protein: 16.9, fat: 6.9, carbs: 66, sugar: 1.0 },
  { name: "Sourdough Bread", category: "Grains", kcal: 265, protein: 9.0, fat: 1.2, carbs: 52, sugar: 2.0, pcsWeight: 45 },
  { name: "Breadcrumbs / Panko", category: "Grains", kcal: 395, protein: 13, fat: 5.3, carbs: 72, sugar: 6.2 },
  { name: "Potato", category: "Produce", kcal: 77, protein: 2.0, fat: 0.1, carbs: 17, sugar: 0.8, pcsWeight: 170 },
  { name: "Sweet Potato", category: "Produce", kcal: 86, protein: 1.6, fat: 0.1, carbs: 20, sugar: 4.2, pcsWeight: 180 },
  { name: "Chickpeas", category: "Legumes", kcal: 164, protein: 8.9, fat: 2.6, carbs: 27, sugar: 4.8 },
  { name: "Black Beans", category: "Legumes", kcal: 132, protein: 8.9, fat: 0.5, carbs: 24, sugar: 0.3 },

  // Oils, Sauces & Sweeteners
  { name: "Extra-Virgin Olive Oil", category: "Oils", kcal: 884, protein: 0, fat: 100, carbs: 0, sugar: 0 },
  { name: "Vegetable / Canola Oil", category: "Oils", kcal: 884, protein: 0, fat: 100, carbs: 0, sugar: 0 },
  { name: "Sesame Oil", category: "Oils", kcal: 884, protein: 0, fat: 100, carbs: 0, sugar: 0 },
  { name: "Soy Sauce", category: "Sauces", kcal: 53, protein: 8.1, fat: 0.6, carbs: 4.9, sugar: 0.4 },
  { name: "Oyster Sauce", category: "Sauces", kcal: 51, protein: 1.4, fat: 0.3, carbs: 11, sugar: 8.5 },
  { name: "Fish Sauce", category: "Sauces", kcal: 35, protein: 5.1, fat: 0, carbs: 3.6, sugar: 3.6 },
  { name: "Honey", category: "Sweeteners", kcal: 304, protein: 0.3, fat: 0, carbs: 82, sugar: 82 },
  { name: "Maple Syrup", category: "Sweeteners", kcal: 260, protein: 0, fat: 0.1, carbs: 67, sugar: 60 },
  { name: "Granulated White Sugar", category: "Sweeteners", kcal: 387, protein: 0, fat: 0, carbs: 100, sugar: 100 },
  { name: "Dark Brown Sugar", category: "Sweeteners", kcal: 380, protein: 0.1, fat: 0, carbs: 98, sugar: 97 },
  { name: "Dark Chocolate Chunks", category: "Baking", kcal: 598, protein: 7.8, fat: 43, carbs: 46, sugar: 24 },
  { name: "Cocoa Powder", category: "Baking", kcal: 228, protein: 19.6, fat: 13.7, carbs: 58, sugar: 1.8 },
  { name: "Peanut Butter", category: "Nuts", kcal: 588, protein: 25, fat: 50, carbs: 20, sugar: 9 },
  { name: "Almonds", category: "Nuts", kcal: 579, protein: 21, fat: 50, carbs: 22, sugar: 4.4 },
  { name: "Walnuts", category: "Nuts", kcal: 654, protein: 15, fat: 65, carbs: 14, sugar: 2.6 },
  { name: "Tomato Paste / Sauce", category: "Sauces", kcal: 82, protein: 4.3, fat: 0.5, carbs: 19, sugar: 12 },
  { name: "Mayonnaise", category: "Sauces", kcal: 680, protein: 1.0, fat: 75, carbs: 0.6, sugar: 0.6 },
  { name: "Chicken Broth / Stock", category: "Sauces", kcal: 15, protein: 1.8, fat: 0.5, carbs: 0.8, sugar: 0.3 },

  // Vegetables, Fruits & Aromatics
  { name: "Fresh Garlic", category: "Aromatics", kcal: 149, protein: 6.4, fat: 0.5, carbs: 33, sugar: 1.0, pcsWeight: 4 },
  { name: "Yellow / Red Onion", category: "Produce", kcal: 40, protein: 1.1, fat: 0.1, carbs: 9.3, sugar: 4.2, pcsWeight: 120 },
  { name: "Green Onion / Scallion", category: "Produce", kcal: 32, protein: 1.8, fat: 0.2, carbs: 7.3, sugar: 2.3, pcsWeight: 15 },
  { name: "Fresh Ginger", category: "Aromatics", kcal: 80, protein: 1.8, fat: 0.8, carbs: 18, sugar: 1.7 },
  { name: "Tomato", category: "Produce", kcal: 18, protein: 0.9, fat: 0.2, carbs: 3.9, sugar: 2.6, pcsWeight: 120 },
  { name: "Sun-Dried Tomatoes", category: "Produce", kcal: 258, protein: 14, fat: 3.0, carbs: 56, sugar: 38 },
  { name: "Fresh Baby Spinach", category: "Produce", kcal: 23, protein: 2.9, fat: 0.4, carbs: 3.6, sugar: 0.4 },
  { name: "Broccoli", category: "Produce", kcal: 34, protein: 2.8, fat: 0.4, carbs: 6.6, sugar: 1.7 },
  { name: "Carrot", category: "Produce", kcal: 41, protein: 0.9, fat: 0.2, carbs: 9.6, sugar: 4.7, pcsWeight: 70 },
  { name: "Bell Pepper", category: "Produce", kcal: 31, protein: 1.0, fat: 0.3, carbs: 6.0, sugar: 4.2, pcsWeight: 140 },
  { name: "Mushrooms", category: "Produce", kcal: 22, protein: 3.1, fat: 0.3, carbs: 3.3, sugar: 2.0 },
  { name: "Avocado", category: "Produce", kcal: 160, protein: 2.0, fat: 15, carbs: 8.5, sugar: 0.7, pcsWeight: 150 },
  { name: "Lemon Juice", category: "Produce", kcal: 22, protein: 0.4, fat: 0.2, carbs: 6.9, sugar: 2.5 },
  { name: "Lime Juice", category: "Produce", kcal: 25, protein: 0.4, fat: 0.1, carbs: 8.4, sugar: 1.7 },
  { name: "Banana", category: "Fruit", kcal: 89, protein: 1.1, fat: 0.3, carbs: 23, sugar: 12, pcsWeight: 118 },
  { name: "Strawberries", category: "Fruit", kcal: 32, protein: 0.7, fat: 0.3, carbs: 7.7, sugar: 4.9 },
  { name: "Blueberries", category: "Fruit", kcal: 57, protein: 0.7, fat: 0.3, carbs: 14, sugar: 10 },
  { name: "Apple", category: "Fruit", kcal: 52, protein: 0.3, fat: 0.2, carbs: 14, sugar: 10, pcsWeight: 180 },

  // Herbs, Spices & Leaveners
  { name: "Fine Sea Salt", category: "Spices", kcal: 0, protein: 0, fat: 0, carbs: 0, sugar: 0 },
  { name: "Black Pepper", category: "Spices", kcal: 251, protein: 10, fat: 3.3, carbs: 64, sugar: 0.6 },
  { name: "Baking Powder", category: "Baking", kcal: 53, protein: 0, fat: 0, carbs: 28, sugar: 0 },
  { name: "Baking Soda", category: "Baking", kcal: 0, protein: 0, fat: 0, carbs: 0, sugar: 0 },
  { name: "Pure Vanilla Extract", category: "Baking", kcal: 288, protein: 0.1, fat: 0.1, carbs: 13, sugar: 13 },
  { name: "Fresh Basil", category: "Herbs", kcal: 23, protein: 3.2, fat: 0.6, carbs: 2.7, sugar: 0.3 },
  { name: "Fresh Cilantro", category: "Herbs", kcal: 23, protein: 2.1, fat: 0.5, carbs: 3.7, sugar: 0.9 },
  { name: "Paprika", category: "Spices", kcal: 282, protein: 14, fat: 13, carbs: 54, sugar: 10 },
  { name: "Cinnamon", category: "Spices", kcal: 247, protein: 4, fat: 1.2, carbs: 81, sugar: 2.2 },
  { name: "Chili Flakes", category: "Spices", kcal: 318, protein: 12, fat: 17, carbs: 57, sugar: 10 }
];

// Dynamically populated with 570+ world ingredients from TheMealDB on load!
let globalIngredientCatalog = INGREDIENT_NUTRITION_DB.map((item) => ({
  name: item.name,
  category: item.category,
  kcal: item.kcal,
  protein: item.protein
}));

async function loadGlobalIngredientsCatalog() {
  try {
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list");
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data.meals)) return;

    const existingLower = new Set(globalIngredientCatalog.map((i) => i.name.toLowerCase()));
    data.meals.forEach((m) => {
      const n = (m.strIngredient || "").trim();
      if (n && !existingLower.has(n.toLowerCase())) {
        existingLower.add(n.toLowerCase());
        globalIngredientCatalog.push({ name: n, category: "World Pantry" });
      }
    });
  } catch (_) {
    // Offline fallback uses built-in 80+ core ingredients seamlessly
  }
}

/* ---------------------------------------------------------
   2. STARTER RECIPES (100% Metric + Real Photos + Nutrition)
   --------------------------------------------------------- */
const STARTER_RECIPES = [
  {
    id: "rec-tuscan-salmon",
    title: "Creamy Garlic Tuscan Salmon",
    description:
      "Pan-seared crispy salmon fillets nestled in a velvety sun-dried tomato, roasted garlic, and baby spinach cream sauce.",
    category: "Dinner",
    tags: ["Dinner", "Quick", "Seafood"],
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    favorite: true,
    photo:
      "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=1000&q=80",
    nutrition: { kcal: 580, protein: 41, fat: 43, carbs: 8, sugar: 4 },
    ingredients: [
      { amount: 360, unit: "g", name: "Salmon Fillet (pat dry)" },
      { amount: 15, unit: "ml", name: "Extra-Virgin Olive Oil" },
      { amount: 30, unit: "g", name: "Unsalted Butter" },
      { amount: 12, unit: "g", name: "Fresh Garlic, finely minced" },
      { amount: 55, unit: "g", name: "Sun-Dried Tomatoes, sliced" },
      { amount: 180, unit: "ml", name: "Heavy Whipping Cream" },
      { amount: 60, unit: "g", name: "Fresh Baby Spinach" },
      { amount: 35, unit: "g", name: "Parmesan Cheese, grated" },
      { amount: 3, unit: "g", name: "Fine Sea Salt & Black Pepper" }
    ],
    steps: [
      {
        text: "Season the salmon generously on both sides with salt and black pepper. Heat 15 ml olive oil in a heavy skillet over medium-high heat.",
        timerMinutes: 0,
        tip: "Patting the salmon completely dry first is the secret to a golden, restaurant-style crust."
      },
      {
        text: "Place salmon skin-side up in the hot skillet and sear undisturbed until golden brown, then flip to finish cooking. Transfer to a warm plate.",
        timerMinutes: 8,
        tip: "Don't move the fillets for the first 4 minutes—they release naturally from the pan once crisp!"
      },
      {
        text: "Lower heat to medium. Melt butter in the same skillet, then sauté minced garlic and sun-dried tomatoes until fragrant.",
        timerMinutes: 2,
        tip: "Keep the heat gentle so the garlic turns sweet and golden rather than bitter."
      },
      {
        text: "Pour in heavy cream, bring to a gentle simmer, and stir in baby spinach and grated Parmesan until wilted and velvety.",
        timerMinutes: 4,
        tip: "Freshly grated Parmesan melts much more smoothly than pre-shredded cheese."
      },
      {
        text: "Return the salmon to the skillet, spoon the warm Tuscan cream sauce over the top, and serve right away.",
        timerMinutes: 1,
        tip: "Delicious over crusty sourdough bread, steamed jasmine rice, or pasta!"
      }
    ]
  },
  {
    id: "rec-brown-butter-pancakes",
    title: "Fluffy Brown-Butter Buttermilk Pancakes",
    description:
      "Cloud-soft weekend pancakes infused with nutty browned butter, vanilla bean aroma, and crisp golden edges.",
    category: "Breakfast",
    tags: ["Breakfast", "Quick", "Vegetarian"],
    prepMinutes: 10,
    cookMinutes: 12,
    servings: 4,
    favorite: false,
    photo:
      "https://images.unsplash.com/photo-1554520735-0a6b8b6ce8b7?auto=format&fit=crop&w=1000&q=80",
    nutrition: { kcal: 395, protein: 10, fat: 16, carbs: 52, sugar: 12 },
    ingredients: [
      { amount: 60, unit: "g", name: "Unsalted Butter (for browning)" },
      { amount: 250, unit: "g", name: "All-Purpose Wheat Flour" },
      { amount: 38, unit: "g", name: "Granulated White Sugar" },
      { amount: 8, unit: "g", name: "Baking Powder" },
      { amount: 3, unit: "g", name: "Baking Soda" },
      { amount: 3, unit: "g", name: "Fine Sea Salt" },
      { amount: 420, unit: "ml", name: "Buttermilk (room temperature)" },
      { amount: 100, unit: "g", name: "Whole Egg (approx. 2 large)" },
      { amount: 7, unit: "ml", name: "Pure Vanilla Extract" }
    ],
    steps: [
      {
        text: "Melt butter in a small saucepan over medium heat, swirling gently until foamy and nutty brown specks appear. Pour into a heatproof bowl to cool slightly.",
        timerMinutes: 4,
        tip: "Watch closely once it foams—butter goes from golden-nutty to burnt in about 20 seconds."
      },
      {
        text: "Whisk flour, sugar, baking powder, baking soda, and sea salt together in a large mixing bowl.",
        timerMinutes: 0,
        tip: ""
      },
      {
        text: "Whisk buttermilk, eggs, vanilla, and cooled brown butter in a separate bowl. Gently fold into the dry ingredients—leave small lumps! Rest the batter.",
        timerMinutes: 5,
        tip: "Over-mixing develops gluten and makes pancakes rubbery. Lumpy batter = cloud-fluffy pancakes!"
      },
      {
        text: "Heat a lightly buttered griddle or non-stick skillet over medium heat. Pour 80 ml ladles of batter, cook until surface bubbles pop, then flip until golden.",
        timerMinutes: 4,
        tip: "Wait until bubbles pop on top and stay open before flipping."
      }
    ]
  },
  {
    id: "rec-skillet-cookie",
    title: "Warm Cast-Iron Skillet Chocolate Chip Cookie",
    description:
      "Crisp caramelized edges with a gooey, molten dark-chocolate center—baked in one skillet and topped with flaky sea salt.",
    category: "Dessert",
    tags: ["Dessert", "Baking"],
    prepMinutes: 12,
    cookMinutes: 18,
    servings: 6,
    favorite: true,
    photo:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1000&q=80",
    nutrition: { kcal: 460, protein: 5, fat: 24, carbs: 56, sugar: 36 },
    ingredients: [
      { amount: 115, unit: "g", name: "Unsalted Butter, melted" },
      { amount: 135, unit: "g", name: "Dark Brown Sugar" },
      { amount: 65, unit: "g", name: "Granulated White Sugar" },
      { amount: 70, unit: "g", name: "Whole Egg + Extra Egg Yolk" },
      { amount: 7, unit: "ml", name: "Pure Vanilla Extract" },
      { amount: 190, unit: "g", name: "All-Purpose Wheat Flour" },
      { amount: 3, unit: "g", name: "Baking Soda" },
      { amount: 3, unit: "g", name: "Fine Sea Salt" },
      { amount: 175, unit: "g", name: "Dark Chocolate Chunks" }
    ],
    steps: [
      {
        text: "Preheat your oven to 175°C. Lightly butter a 20 cm to 23 cm oven-safe cast-iron skillet.",
        timerMinutes: 0,
        tip: "If you don't have a cast-iron skillet, a 20 cm metal cake tin or ceramic baking dish works great!"
      },
      {
        text: "Whisk melted butter, brown sugar, and white sugar together for 1 minute until glossy. Whisk in the egg, extra yolk, and vanilla extract.",
        timerMinutes: 1,
        tip: "The extra egg yolk gives the center its rich, fudgy bakery chew."
      },
      {
        text: "Fold in flour, baking soda, and salt just until combined, then stir in most of the dark chocolate chunks (save 30 g for the top!). Smooth into the skillet.",
        timerMinutes: 0,
        tip: "Press the reserved chocolate chunks right on top before baking for glossy melted puddles."
      },
      {
        text: "Bake at 175°C until the outer edges are golden-brown and set, while the very center still looks soft.",
        timerMinutes: 18,
        tip: "Pull it out when the center looks slightly soft—residual heat in the cast iron finishes baking it!"
      },
      {
        text: "Sprinkle with flaky sea salt and let the skillet rest for 5 minutes before scooping warm with vanilla ice cream.",
        timerMinutes: 5,
        tip: ""
      }
    ]
  }
];

const CATEGORIES = [
  { id: "All", label: "All Dishes", icon: "" },
  { id: "Favorites", label: "Favorites", icon: ICONS.heartOutline },
  { id: "Breakfast", label: "Breakfast", icon: "" },
  { id: "Lunch", label: "Lunch", icon: "" },
  { id: "Dinner", label: "Dinner", icon: "" },
  { id: "Dessert", label: "Dessert", icon: "" },
  { id: "Quick", label: "Quick (< 30m)", icon: ICONS.bolt }
];

const VIEW_META = {
  big: {
    label: "Gallery",
    svg: `<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><rect x="2" y="3" width="7" height="14" rx="2"></rect><rect x="11" y="3" width="7" height="14" rx="2"></rect></svg>`
  },
  small: {
    label: "Compact",
    svg: `<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><rect x="2" y="2" width="4.5" height="4.5" rx="1"></rect><rect x="7.75" y="2" width="4.5" height="4.5" rx="1"></rect><rect x="13.5" y="2" width="4.5" height="4.5" rx="1"></rect><rect x="2" y="7.75" width="4.5" height="4.5" rx="1"></rect><rect x="7.75" y="7.75" width="4.5" height="4.5" rx="1"></rect><rect x="13.5" y="7.75" width="4.5" height="4.5" rx="1"></rect><rect x="2" y="13.5" width="4.5" height="4.5" rx="1"></rect><rect x="7.75" y="13.5" width="4.5" height="4.5" rx="1"></rect><rect x="13.5" y="13.5" width="4.5" height="4.5" rx="1"></rect></svg>`
  },
  list: {
    label: "List",
    svg: `<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><rect x="2" y="3" width="16" height="3.2" rx="1.2"></rect><rect x="2" y="8.4" width="16" height="3.2" rx="1.2"></rect><rect x="2" y="13.8" width="16" height="3.2" rx="1.2"></rect></svg>`
  }
};

const DEFAULT_SETTINGS = {
  theme: "system",
  ambientFire: true,
  showCardNutrition: true,
  showCardIngredients: true,
  keepScreenAwake: true,
  autoReadVoice: false,
  timerSound: true
};

const RADIO_STATIONS = [
  { id: "3h2Icu41e1k", name: "Hearth Jazz", sub: "Warm Cooking Jazz • CH 1", freq: "88.5", needle: 10 },
  { id: "WYbBXGiPsNI", name: "Brunch Vinyl", sub: "Golden Café Beats • CH 2", freq: "93.2", needle: 29 },
  { id: "iE1MvtIFJxY", name: "Midnight Bistro", sub: "Slow Acoustic Lo-Fi • CH 3", freq: "97.8", needle: 49 },
  { id: "TceIWoHzSAw", name: "Autumn Fire", sub: "Fireside Instrumentals • CH 4", freq: "102.4", needle: 69 },
  { id: "-89jIXmjX2Q", name: "Late Simmer", sub: "Chill Night Radio • CH 5", freq: "106.9", needle: 88 }
];

/* ---------------------------------------------------------
   3. APP STATE
   --------------------------------------------------------- */
const state = {
  recipes: loadRecipes(),
  settings: loadSettings(),
  activeCategory: "All",
  searchQuery: "",
  viewMode: localStorage.getItem(VIEW_MODE_KEY) || "big",
  customServings: {},
  openRecipeId: null,
  checkedIngredients: new Set(),
  wakeLockSentinel: null,
  editorPhotoData: "",
  deleteConfirmTimer: null,
  dishSearchTimer: null,
  lastWorldMeals: [],
  exportSearch: "",
  exportSelectedIds: new Set(),
  exportSelectionInitialized: false
};

/* ---------------------------------------------------------
   4. SETTINGS, THEME, WAKE LOCK & CHIME HELPERS
   --------------------------------------------------------- */
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (_) {}
  return { ...DEFAULT_SETTINGS };
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
}

function applyTheme() {
  const choice = state.settings.theme || "system";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = choice === "system" ? (systemDark ? "dark" : "light") : choice;
  document.documentElement.setAttribute("data-theme", resolved);

  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.themeChoice === choice);
  });
}

async function syncWakeLock() {
  if (!("wakeLock" in navigator)) return;
  try {
    if (state.settings.keepScreenAwake && document.visibilityState === "visible") {
      if (!state.wakeLockSentinel) {
        state.wakeLockSentinel = await navigator.wakeLock.request("screen");
        state.wakeLockSentinel.addEventListener("release", () => {
          state.wakeLockSentinel = null;
        });
      }
    } else if (state.wakeLockSentinel) {
      await state.wakeLockSentinel.release();
      state.wakeLockSentinel = null;
    }
  } catch (_) {}
}

function playKitchenChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [587.33, 880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.11;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  } catch (_) {}
}

function syncExportSelection() {
  const validIds = new Set(state.recipes.map((r) => r.id));
  if (!state.exportSelectionInitialized) {
    state.exportSelectionInitialized = true;
    state.recipes.forEach((r) => state.exportSelectedIds.add(r.id));
  } else {
    state.exportSelectedIds.forEach((id) => {
      if (!validIds.has(id)) state.exportSelectedIds.delete(id);
    });
  }
}

function getSelectedExportRecipes() {
  syncExportSelection();
  return state.recipes.filter((r) => state.exportSelectedIds.has(r.id));
}

function renderExportDishList() {
  syncExportSelection();
  const listEl = document.getElementById("export-dish-list");
  if (!listEl) return;

  const q = state.exportSearch.trim().toLowerCase();
  const matches = state.recipes.filter(
    (r) => !q || r.title.toLowerCase().includes(q) || (r.category || "").toLowerCase().includes(q)
  );

  if (matches.length === 0) {
    listEl.innerHTML = `<div class="smart-status-row">No dishes match "${escapeHtml(q)}"</div>`;
  } else {
    listEl.innerHTML = matches
      .map((r) => {
        const checked = state.exportSelectedIds.has(r.id) ? "checked" : "";
        return `
          <label class="export-dish-row">
            <input type="checkbox" data-export-id="${escapeHtml(r.id)}" ${checked} />
            <span>${escapeHtml(r.title)}</span>
            <small>${escapeHtml(r.category || "")}</small>
          </label>
        `;
      })
      .join("");
  }

  const selCount = getSelectedExportRecipes().length;
  const pdfLbl = document.getElementById("export-pdf-label");
  const jsonLbl = document.getElementById("export-json-label");
  if (pdfLbl) pdfLbl.textContent = selCount > 0 ? `Export PDF (${selCount})` : "Export PDF";
  if (jsonLbl) jsonLbl.textContent = selCount > 0 ? `Export .json (${selCount})` : "Export (.json)";
}

function updateBackupStats() {
  const payload = JSON.stringify({ recipes: state.recipes });
  const kb = Math.max(1, Math.round(new Blob([payload]).size / 1024));
  const count = state.recipes.length;
  const el = document.getElementById("backup-stats-text");
  if (el) {
    el.textContent = `${count} ${count === 1 ? "dish" : "dishes"} saved locally (~${kb} KB). Search and select specific dishes below to export.`;
  }
  renderExportDishList();
}

function syncSettingsControlsUI() {
  applyTheme();
  updateBackupStats();
  applyAmbientFireSetting();
  const fireToggle = document.getElementById("toggle-ambient-fire");
  if (fireToggle) fireToggle.checked = Boolean(state.settings.ambientFire);
  document.getElementById("toggle-card-nutrition").checked = Boolean(state.settings.showCardNutrition);
  document.getElementById("toggle-card-ingredients").checked = Boolean(state.settings.showCardIngredients);
  document.getElementById("toggle-wake-lock").checked = Boolean(state.settings.keepScreenAwake);
  document.getElementById("toggle-voice-auto").checked = Boolean(state.settings.autoReadVoice);
  document.getElementById("toggle-timer-sound").checked = Boolean(state.settings.timerSound);
}

/* ---------------------------------------------------------
   5. METRIC FORMATTING & STORAGE HELPERS
   --------------------------------------------------------- */
function normalizeLegacyIngredients(recipes) {
  let changed = false;
  recipes.forEach((rec) => {
    if (!Array.isArray(rec.ingredients)) return;
    let hadLegacyPcs = false;
    rec.ingredients.forEach((ing) => {
      if (String(ing.unit || "").toLowerCase() === "pcs") {
        hadLegacyPcs = true;
        changed = true;
        const entry = matchNutritionEntry(ing.name);
        const amt = Number(ing.amount) || 1;
        const isLiquid = /milk|cream|oil|water|sauce|broth|stock|vinegar|juice|syrup|wine|honey/i.test(ing.name || "");
        if (amt >= 20) {
          ing.unit = isLiquid ? "ml" : "g";
        } else {
          ing.amount = Math.round(amt * (entry?.pcsWeight || (isLiquid ? 15 : 50)));
          ing.unit = isLiquid ? "ml" : "g";
        }
      }
    });
    // Recalculate absurd nutrition values caused by the old pcs bug (e.g. > 2500 kcal/serving)
    if (hadLegacyPcs && rec.nutrition && Number(rec.nutrition.kcal) > 2500) {
      const servings = Math.max(1, Number(rec.servings) || 2);
      let k = 0, p = 0, f = 0, c = 0, s = 0, m = 0;
      rec.ingredients.forEach((ing) => {
        const entry = matchNutritionEntry(ing.name);
        if (!entry) return;
        const g = estimateGramsFromRow(ing.amount, ing.unit, entry);
        const fac = g / 100;
        k += entry.kcal * fac; p += entry.protein * fac; f += entry.fat * fac; c += entry.carbs * fac; s += entry.sugar * fac;
        m++;
      });
      if (m > 0) {
        rec.nutrition = {
          kcal: Math.round(k / servings),
          protein: Math.round(p / servings),
          fat: Math.round(f / servings),
          carbs: Math.round(c / servings),
          sugar: Math.round(s / servings)
        };
      }
    }
  });
  return changed;
}

function loadRecipes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (normalizeLegacyIngredients(parsed)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    }
  } catch (_) {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(STARTER_RECIPES));
  return JSON.parse(JSON.stringify(STARTER_RECIPES));
}

function saveRecipes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.recipes));
    return true;
  } catch (_) {
    showToast("Browser storage is full — try removing a large photo or exporting a backup.");
    return false;
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getEffectiveServings(recipe) {
  return state.customServings[recipe.id] ?? recipe.servings ?? 2;
}

function adjustRecipeServings(recipeId, deltaOrReset) {
  const recipe = state.recipes.find((r) => r.id === recipeId);
  if (!recipe) return;

  if (deltaOrReset === "reset") {
    delete state.customServings[recipeId];
  } else {
    const current = getEffectiveServings(recipe);
    const next = Math.max(1, Math.min(40, current + Number(deltaOrReset)));
    if (next === recipe.servings) {
      delete state.customServings[recipeId];
    } else {
      state.customServings[recipeId] = next;
    }
  }

  renderRecipeGrid();
  if (state.openRecipeId === recipeId) renderRecipeModal();
}

function formatMetricQuantity(amount, unit, scaleFactor = 1) {
  if (amount == null || isNaN(amount) || amount <= 0) {
    return unit ? escapeHtml(unit) : "";
  }

  const scaled = amount * scaleFactor;
  const cleanUnit = (unit || "g").trim();

  if (cleanUnit.toLowerCase() === "g" && scaled >= 1000) {
    return `${Math.round((scaled / 1000) * 100) / 100} kg`;
  }
  if (cleanUnit.toLowerCase() === "ml" && scaled >= 1000) {
    return `${Math.round((scaled / 1000) * 100) / 100} L`;
  }

  const formattedNum = scaled < 15 ? Math.round(scaled * 10) / 10 : Math.round(scaled);
  return cleanUnit ? `${formattedNum} ${cleanUnit}` : `${formattedNum}`;
}

function renderNutritionTableHtml(nutrition) {
  if (!nutrition) return "";
  return `
    <div class="nutrition-box" aria-label="Nutrition per serving">
      <div class="nutrition-caption">
        <span>Nutrition</span>
        <span>Per Serving</span>
      </div>
      <div class="nutrition-grid">
        <div class="nutri-cell nutri-kcal">
          <span class="nutri-val">${escapeHtml(nutrition.kcal ?? "—")}</span>
          <span class="nutri-lbl">kcal</span>
        </div>
        <div class="nutri-cell">
          <span class="nutri-val">${escapeHtml(nutrition.protein ?? 0)}g</span>
          <span class="nutri-lbl">Protein</span>
        </div>
        <div class="nutri-cell">
          <span class="nutri-val">${escapeHtml(nutrition.fat ?? 0)}g</span>
          <span class="nutri-lbl">Fat</span>
        </div>
        <div class="nutri-cell">
          <span class="nutri-val">${escapeHtml(nutrition.carbs ?? 0)}g</span>
          <span class="nutri-lbl">Carbs</span>
        </div>
        <div class="nutri-cell">
          <span class="nutri-val">${escapeHtml(nutrition.sugar ?? 0)}g</span>
          <span class="nutri-lbl">Sugar</span>
        </div>
      </div>
    </div>
  `;
}

let toastTimer = null;
function showToast(message) {
  const toastEl = document.getElementById("toast");
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2900);
}

/* ---------------------------------------------------------
   6. 3D INTERACTIVE AD-STYLE INTRO & CALM AMBIENT HEARTH FIRE
   --------------------------------------------------------- */
let introRafId = null;
let introAutoTimer = null;
let introActive = false;

function dismissIntroSplash() {
  const splash = document.getElementById("intro-splash");
  if (!splash || !introActive) return;
  introActive = false;
  clearTimeout(introAutoTimer);
  splash.classList.add("intro-exit");
  setTimeout(() => {
    cancelAnimationFrame(introRafId);
  }, 600);
}

function playOneSecondIntro() {
  const splash = document.getElementById("intro-splash");
  const canvas = document.getElementById("intro-3d-canvas");
  const logoHud = document.getElementById("intro-phase-logo");
  if (!splash || !canvas) return;

  introActive = true;
  splash.classList.remove("intro-exit");
  logoHud.classList.remove("visible");

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  const onPointerMove = (ev) => {
    const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
    const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
    targetTiltX = (cx / window.innerWidth - 0.5) * 2;
    targetTiltY = (cy / window.innerHeight - 0.5) * 2;
  };
  splash.addEventListener("pointermove", onPointerMove, { passive: true });

  // 3D stylized culinary ingredients flying from deep space into the skillet
  const types = ["tomato", "garlic", "leaf", "lemon", "salmon", "butter", "chili", "pepper"];
  const ingredients3D = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 260 + Math.random() * 380;
    return {
      type: types[i % types.length],
      angle,
      startX: Math.cos(angle) * dist,
      startY: Math.sin(angle) * dist * 0.85 - 90,
      startZ: 420 + Math.random() * 520,
      targetX: Math.cos(angle) * (20 + Math.random() * 44),
      targetY: Math.sin(angle) * (8 + Math.random() * 20) - 22,
      targetZ: (Math.random() - 0.5) * 36,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.11,
      size: 16 + Math.random() * 14,
      delay: (i % 10) * 0.08
    };
  });

  const embers = Array.from({ length: 46 }, () => ({
    x: (Math.random() - 0.5) * window.innerWidth * 0.7,
    y: 120 + Math.random() * 160,
    vy: 1.0 + Math.random() * 2.2,
    r: 1.5 + Math.random() * 3.0,
    alpha: 0.35 + Math.random() * 0.65,
    hue: 18 + Math.random() * 28
  }));

  function drawIngredient(type, s) {
    if (type === "tomato") {
      const g = ctx.createRadialGradient(-s * 0.25, -s * 0.25, s * 0.1, 0, 0, s);
      g.addColorStop(0, "#ff8769");
      g.addColorStop(0.55, "#e03e24");
      g.addColorStop(1, "#7d1309");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#488f4c";
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.55, s * 0.22, s * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "garlic") {
      ctx.fillStyle = "#f4e9d8";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.7);
      ctx.bezierCurveTo(s * 0.7, -s * 0.1, s * 0.6, s * 0.65, 0, s * 0.55);
      ctx.bezierCurveTo(-s * 0.6, s * 0.65, -s * 0.7, -s * 0.1, 0, -s * 0.7);
      ctx.fill();
    } else if (type === "leaf") {
      const g = ctx.createLinearGradient(-s * 0.5, -s * 0.5, s * 0.5, s * 0.5);
      g.addColorStop(0, "#85cf86");
      g.addColorStop(1, "#2a6938");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.75, s * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, 0);
      ctx.lineTo(s * 0.55, 0);
      ctx.stroke();
    } else if (type === "lemon") {
      ctx.fillStyle = "#ffd34d";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff5cc";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f5bd2c";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "salmon") {
      const g = ctx.createLinearGradient(-s, -s * 0.4, s, s * 0.4);
      g.addColorStop(0, "#ff9975");
      g.addColorStop(1, "#d45331");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-s * 0.85, -s * 0.42, s * 1.7, s * 0.84, s * 0.25);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,235,220,0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, -s * 0.36);
      ctx.lineTo(-s * 0.2, s * 0.36);
      ctx.moveTo(s * 0.05, -s * 0.36);
      ctx.lineTo(s * 0.3, s * 0.36);
      ctx.stroke();
    } else if (type === "butter") {
      ctx.fillStyle = "#ffe58c";
      ctx.beginPath();
      ctx.roundRect(-s * 0.48, -s * 0.38, s * 0.96, s * 0.76, 4);
      ctx.fill();
      ctx.fillStyle = "#fff5cf";
      ctx.fillRect(-s * 0.42, -s * 0.32, s * 0.84, s * 0.22);
    } else if (type === "chili") {
      ctx.strokeStyle = "#e82b1a";
      ctx.lineWidth = s * 0.26;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ffb84d";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const startTime = performance.now();
  let logoShown = false;

  function renderFrame(now) {
    if (!introActive) return;
    const elapsed = (now - startTime) / 1000;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2 - 42;

    tiltX += (targetTiltX - tiltX) * 0.08;
    tiltY += (targetTiltY - tiltY) * 0.08;

    ctx.clearRect(0, 0, w, h);

    // 1. Warm ignition glow behind skillet
    const ignition = Math.min(1, Math.max(0, (elapsed - 1.1) / 1.4));
    const glowR = 140 + ignition * 190;
    const bgGlow = ctx.createRadialGradient(cx, cy + 10, 10, cx, cy + 10, glowR);
    bgGlow.addColorStop(0, `rgba(255, 138, 56, ${0.18 + ignition * 0.38})`);
    bgGlow.addColorStop(0.55, `rgba(200, 68, 22, ${0.08 + ignition * 0.16})`);
    bgGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. 3D Cast-Iron Skillet assembling in center
    const panScale = Math.min(1, elapsed / 1.2);
    const easePan = 1 - Math.pow(1 - panScale, 3);
    const panX = cx + tiltX * 22;
    const panY = cy + 16 + tiltY * 14 + (1 - easePan) * 140;

    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(easePan, easePan);

    // Skillet handle
    ctx.fillStyle = "#1c120e";
    ctx.strokeStyle = "#6e4e3d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(76, -8, 86, 18, 9);
    ctx.fill();
    ctx.stroke();

    // Skillet body ellipse (3D perspective)
    ctx.fillStyle = "#130b08";
    ctx.beginPath();
    ctx.ellipse(0, 18, 98, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    const rimGrad = ctx.createLinearGradient(-102, 0, 102, 0);
    rimGrad.addColorStop(0, "#4e3326");
    rimGrad.addColorStop(0.3, "#e39b66");
    rimGrad.addColorStop(0.5, "#6b432e");
    rimGrad.addColorStop(0.75, "#f0b27c");
    rimGrad.addColorStop(1, "#331f17");
    ctx.fillStyle = "#1c110d";
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 102, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sizzling golden glaze glow inside skillet when assembled
    if (ignition > 0.05) {
      const sizzleGrad = ctx.createRadialGradient(0, -4, 4, 0, -4, 86);
      sizzleGrad.addColorStop(0, `rgba(255, 198, 98, ${ignition * 0.55})`);
      sizzleGrad.addColorStop(1, "rgba(220, 74, 24, 0)");
      ctx.fillStyle = sizzleGrad;
      ctx.beginPath();
      ctx.ellipse(0, -2, 88, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Flying 3D Ingredients spiraling from space into the skillet
    ingredients3D.forEach((p) => {
      const localT = Math.max(0, Math.min(1, (elapsed - p.delay) / 2.2));
      const ease = 1 - Math.pow(1 - localT, 3);
      const swirl = (1 - ease) * Math.PI * 1.6;

      const x3 = p.startX * (1 - ease) + p.targetX * ease;
      const y3 = p.startY * (1 - ease) + p.targetY * ease - Math.sin(ease * Math.PI) * 58;
      const z3 = p.startZ * (1 - ease) + p.targetZ * ease;

      const rx = x3 * Math.cos(swirl * 0.35) - tiltX * (60 - z3 * 0.06);
      const ry = y3 + tiltY * 18;

      const fov = 560;
      const scale = fov / Math.max(120, fov + z3);
      const sx = cx + rx * scale;
      const sy = cy + ry * scale;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(p.rot + elapsed * p.rotSpeed * 12 * (1 - ease * 0.7));
      ctx.scale(scale * (1.15 - ease * 0.25), scale * (1.15 - ease * 0.25));
      ctx.globalAlpha = Math.min(1, localT * 3);
      drawIngredient(p.type, p.size);
      ctx.restore();
    });

    // 4. Rising warm hearth flames & golden sparks upon assembly
    if (elapsed > 1.8) {
      const fAlpha = Math.min(1, (elapsed - 1.8) / 0.9);
      embers.forEach((e) => {
        e.y -= e.vy * (0.8 + fAlpha * 0.7);
        if (e.y < -180) {
          e.y = 30;
          e.x = (Math.random() - 0.5) * 200;
        }
        const ex = cx + e.x + Math.sin(elapsed * 2 + e.r) * 14 + tiltX * 16;
        const ey = cy + e.y;
        const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, e.r * 3);
        g.addColorStop(0, `hsla(${e.hue}, 100%, 72%, ${e.alpha * fAlpha})`);
        g.addColorStop(1, `hsla(${e.hue}, 95%, 50%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ex, ey, e.r * 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (elapsed >= 2.6 && !logoShown) {
      logoShown = true;
      logoHud.classList.add("visible");
    }

    introRafId = requestAnimationFrame(renderFrame);
  }

  cancelAnimationFrame(introRafId);
  introRafId = requestAnimationFrame(renderFrame);

  clearTimeout(introAutoTimer);
  introAutoTimer = setTimeout(dismissIntroSplash, 5000);
}

/* --- Calm Transparent Cozy Hearth Fire Background --- */
let ambientFireRafId = null;
function applyAmbientFireSetting() {
  const canvas = document.getElementById("ambient-fire-canvas");
  if (!canvas) return;
  const enabled = Boolean(state.settings.ambientFire);
  canvas.classList.toggle("is-off", !enabled);

  if (!enabled) {
    cancelAnimationFrame(ambientFireRafId);
    ambientFireRafId = null;
    return;
  }

  if (ambientFireRafId) return;
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const wisps = Array.from({ length: 10 }, (_, i) => ({
    xFrac: 0.08 + (i / 9) * 0.84,
    phase: Math.random() * Math.PI * 2,
    speed: 0.008 + Math.random() * 0.008,
    width: 120 + Math.random() * 140,
    height: 180 + Math.random() * 180
  }));

  const sparks = Array.from({ length: 24 }, () => ({
    x: Math.random() * window.innerWidth,
    y: window.innerHeight * (0.5 + Math.random() * 0.6),
    vy: 0.28 + Math.random() * 0.55,
    r: 1.2 + Math.random() * 2.2,
    a: 0.14 + Math.random() * 0.24
  }));

  let t = 0;
  function tickFire() {
    if (!state.settings.ambientFire) {
      ambientFireRafId = null;
      return;
    }
    t++;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Calm glowing hearth flames rising subtly along bottom edge
    wisps.forEach((wp) => {
      const fx = wp.xFrac * w + Math.sin(t * wp.speed + wp.phase) * 28;
      const fh = wp.height + Math.sin(t * wp.speed * 1.4 + wp.phase) * 32;
      const fy = h - fh * 0.35;
      const g = ctx.createRadialGradient(fx, fy, 10, fx, fy, wp.width);
      g.addColorStop(0, "rgba(255, 134, 52, 0.24)");
      g.addColorStop(0.5, "rgba(218, 72, 24, 0.11)");
      g.addColorStop(1, "rgba(200, 50, 12, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(fx, fy, wp.width, fh * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gentle rising embers
    sparks.forEach((s) => {
      s.y -= s.vy;
      s.x += Math.sin(t * 0.015 + s.r * 5) * 0.35;
      if (s.y < h * 0.18) {
        s.y = h + 10;
        s.x = Math.random() * w;
      }
      ctx.fillStyle = `rgba(255, 186, 98, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ambientFireRafId = requestAnimationFrame(tickFire);
  }
  ambientFireRafId = requestAnimationFrame(tickFire);
}

/* ---------------------------------------------------------
   7. AUTO-NUTRITION ENGINE & WORLD COOKBOOK AUTO-FILL
   --------------------------------------------------------- */
function matchNutritionEntry(ingredientName) {
  const lower = String(ingredientName || "").toLowerCase().trim();
  if (!lower) return null;

  // 1. Exact or substring match against our nutrition database
  for (const item of INGREDIENT_NUTRITION_DB) {
    const itemLower = item.name.toLowerCase();
    const parts = itemLower.split(/[\/,(]/).map((s) => s.trim()).filter(Boolean);
    if (lower === itemLower || parts.some((p) => lower.includes(p) || p.includes(lower))) {
      return item;
    }
  }

  // 2. Smart word-level match (e.g., "diced chicken" -> "Chicken Breast")
  const words = lower.split(/[^a-z]+/).filter((w) => w.length >= 4);
  for (const w of words) {
    const found = INGREDIENT_NUTRITION_DB.find((item) => item.name.toLowerCase().includes(w));
    if (found) return found;
  }

  return null;
}

function estimateGramsFromRow(amount, unit, entry) {
  const qty = Number(amount) || 0;
  if (qty <= 0) return 0;
  const u = (unit || "g").toLowerCase();
  let grams = qty;
  if (u === "kg" || u === "l") grams = qty * 1000;
  else if (u === "pinch") grams = qty * 1;
  else if (u === "g" || u === "ml") grams = qty;
  // Sanity cap for single ingredient entry (5 kg max) to avoid runaway math
  return Math.min(5000, Math.max(0, grams));
}

function autoCalculateNutrition(showFeedbackToast = false) {
  const servings = Math.max(1, Number(document.getElementById("recipe-servings-input").value) || 2);
  let totalKcal = 0;
  let totalProtein = 0;
  let totalFat = 0;
  let totalCarbs = 0;
  let totalSugar = 0;
  let matchedCount = 0;

  document.querySelectorAll("#ingredients-builder .ingredient-row-editor").forEach((row) => {
    const amount = Number(row.querySelector(".ing-amount-input").value) || 0;
    const unit = row.querySelector(".ing-unit-input").value;
    const name = row.querySelector(".ing-name-input").value.trim();
    if (!name || amount <= 0) return;

    const entry = matchNutritionEntry(name);
    if (!entry) return;

    const grams = estimateGramsFromRow(amount, unit, entry);
    const factor = grams / 100;
    totalKcal += entry.kcal * factor;
    totalProtein += entry.protein * factor;
    totalFat += entry.fat * factor;
    totalCarbs += entry.carbs * factor;
    totalSugar += entry.sugar * factor;
    matchedCount++;
  });

  const statusEl = document.getElementById("nutrition-calc-status");
  if (matchedCount > 0) {
    document.getElementById("nutri-kcal-input").value = Math.round(totalKcal / servings);
    document.getElementById("nutri-protein-input").value = Math.round(totalProtein / servings);
    document.getElementById("nutri-fat-input").value = Math.round(totalFat / servings);
    document.getElementById("nutri-carbs-input").value = Math.round(totalCarbs / servings);
    document.getElementById("nutri-sugar-input").value = Math.round(totalSugar / servings);
    statusEl.textContent = `Auto-calculated per serving from ${matchedCount} matched ${matchedCount === 1 ? "ingredient" : "ingredients"}.`;
    if (showFeedbackToast) showToast("Nutrition recalculated from metric ingredients!");
  } else {
    statusEl.textContent =
      "Add metric ingredient amounts above to auto-calculate nutrition per serving.";
    if (showFeedbackToast) showToast("Add at least one recognized ingredient with a gram/ml amount first.");
  }
}

// Convert free-form world recipe measures (cups, tbsp, oz, lb, 338g, 200ml) -> Strictly Metric (g / ml)
function parseMeasureToMetric(measureStr, ingredientName) {
  const raw = String(measureStr || "").trim().toLowerCase();
  if (!raw) return { amount: 50, unit: "g" };

  // Parse leading number (handles 1/2, 1 1/2, 2.5, 338g, etc.)
  let qty = 1;
  const fracMix = raw.match(/^(\d+)\s+(\d+)\/(\d+)/);
  const fracOnly = raw.match(/^(\d+)\/(\d+)/);
  const decNum = raw.match(/^(\d+(?:\.\d+)?)/);

  if (fracMix) {
    qty = Number(fracMix[1]) + Number(fracMix[2]) / Number(fracMix[3]);
  } else if (fracOnly) {
    qty = Number(fracOnly[1]) / Number(fracOnly[2]);
  } else if (decNum) {
    qty = Number(decNum[1]);
  }

  const isLiquid = /milk|cream|oil|water|sauce|broth|stock|vinegar|juice|syrup|wine|honey/i.test(
    ingredientName
  );
  const unitHint = isLiquid ? "ml" : "g";

  // Match units even when glued directly to digits (e.g., "338g", "200ml", "1.5kg", "2tbsp")
  if (/(?:^|[\d\s])(?:kg|kilo|kilograms?)\b/i.test(raw)) return { amount: Math.round(qty * 1000), unit: "g" };
  if (/(?:^|[\d\s])(?:ml|millilit(?:er|re)s?)\b/i.test(raw)) return { amount: Math.round(qty), unit: "ml" };
  if (/(?:^|[\d\s])(?:g|gr|grams?)\b/i.test(raw)) return { amount: Math.round(qty), unit: "g" };
  if (/(?:^|[\d\s])(?:l|lit(?:er|re)s?)\b/i.test(raw)) return { amount: Math.round(qty * 1000), unit: "ml" };
  if (/(?:^|[\d\s])(?:lb|lbs|pounds?)\b/i.test(raw)) return { amount: Math.round(qty * 454), unit: "g" };
  if (/(?:^|[\d\s])(?:oz|ounces?)\b/i.test(raw)) return { amount: Math.round(qty * 28.35), unit: unitHint };
  if (/cups?/i.test(raw)) return { amount: Math.round(qty * (isLiquid ? 240 : 140)), unit: unitHint };
  if (/tbsp|tblsp|tablespoons?|tbs\b/i.test(raw)) return { amount: Math.round(qty * 15), unit: unitHint };
  if (/tsp|teaspoons?/i.test(raw)) return { amount: Math.round(qty * 5), unit: unitHint };
  if (/pinch|dash|to taste/i.test(raw)) return { amount: 2, unit: "g" };
  if (/cloves?/i.test(raw)) return { amount: Math.round(qty * 4), unit: "g" };
  if (/handful/i.test(raw)) return { amount: Math.round(qty * 35), unit: "g" };

  // Fallback to smart metric weight (NEVER "pcs"!)
  const entry = matchNutritionEntry(ingredientName);
  if (qty >= 20) return { amount: Math.round(qty), unit: unitHint };
  const weightEach = entry?.pcsWeight || (isLiquid ? 15 : 50);
  return { amount: Math.max(5, Math.round(qty * weightEach)), unit: unitHint };
}

function mapWorldCategory(cat) {
  const c = String(cat || "").toLowerCase();
  if (c.includes("breakfast")) return "Breakfast";
  if (c.includes("dessert")) return "Dessert";
  if (c.includes("starter") || c.includes("side")) return "Snack";
  return "Dinner";
}

function extractTimerFromStep(text) {
  const m = text.match(/(\d+)\s*(?:-\s*\d+\s*)?(?:min|mins|minute|minutes)\b/i);
  if (m) return Math.min(180, Math.max(1, Number(m[1])));
  return 0;
}

async function searchWorldDishes(query) {
  const box = document.getElementById("dish-suggestions");
  if (!query || query.length < 2) {
    box.classList.add("hidden");
    return;
  }

  box.innerHTML = `<div class="smart-status-row">Searching World Cookbook library...</div>`;
  box.classList.remove("hidden");

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`
    );
    const data = await res.json();
    const meals = Array.isArray(data.meals) ? data.meals.slice(0, 7) : [];
    state.lastWorldMeals = meals;

    if (meals.length === 0) {
      box.innerHTML = `<div class="smart-status-row">No global match for "${escapeHtml(query)}" — keep typing to create your own custom dish!</div>`;
      return;
    }

    box.innerHTML = meals
      .map(
        (m, idx) => `
        <button type="button" class="smart-item" data-world-meal-idx="${idx}" role="option">
          <img class="smart-item-thumb" src="${escapeHtml(m.strMealThumb)}" alt="" loading="lazy" />
          <span class="smart-item-info">
            <strong>${escapeHtml(m.strMeal)}</strong>
            <small>${escapeHtml(m.strArea || "Global")} • ${escapeHtml(m.strCategory || "Dish")}</small>
          </span>
          <span class="smart-item-pill">Auto-Fill</span>
        </button>
      `
      )
      .join("");
  } catch (_) {
    box.innerHTML = `<div class="smart-status-row">Offline mode — type your own custom recipe below.</div>`;
  }
}

function applyWorldMealToEditor(meal) {
  document.getElementById("dish-suggestions").classList.add("hidden");
  document.getElementById("recipe-title-input").value = meal.strMeal || "";
  document.getElementById("recipe-category-input").value = mapWorldCategory(meal.strCategory);

  const tagParts = [meal.strArea, meal.strCategory]
    .concat((meal.strTags || "").split(","))
    .map((s) => (s || "").trim())
    .filter(Boolean);
  document.getElementById("recipe-tags-input").value = Array.from(new Set(tagParts)).join(", ");

  document.getElementById("recipe-desc-input").value = `Classic ${meal.strArea || "international"} ${(meal.strCategory || "dish").toLowerCase()} auto-filled from the World Cookbook library and converted to metric units.`;
  document.getElementById("recipe-prep-input").value = 15;
  document.getElementById("recipe-cook-input").value = 25;
  document.getElementById("recipe-servings-input").value = 4;

  // Photo
  state.editorPhotoData = "";
  const thumb = meal.strMealThumb || "";
  document.getElementById("photo-url-input").value = thumb;
  setEditorPhotoPreview(thumb, "Loaded dish photo from World Cookbook.");

  // Parse up to 20 ingredients & convert to metric!
  const ingContainer = document.getElementById("ingredients-builder");
  ingContainer.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    const ingName = (meal[`strIngredient${i}`] || "").trim();
    const rawMeasure = (meal[`strMeasure${i}`] || "").trim();
    if (!ingName) continue;
    const { amount, unit } = parseMeasureToMetric(rawMeasure, ingName);
    ingContainer.appendChild(createIngredientRowEl({ amount, unit, name: ingName }));
  }
  if (ingContainer.children.length === 0) {
    ingContainer.appendChild(createIngredientRowEl({ unit: "g" }));
  }

  // Split instructions into clean steps & detect timers!
  const stepContainer = document.getElementById("steps-builder");
  stepContainer.innerHTML = "";
  const rawInst = String(meal.strInstructions || "").replace(/\r\n/g, "\n").trim();
  let chunks = rawInst
    .split(/\n+/)
    .map((s) => s.replace(/^step\s*\d+[:.)]?\s*/i, "").trim())
    .filter((s) => s.length > 8);

  if (chunks.length <= 1 && rawInst.length > 140) {
    chunks = rawInst
      .split(/(?<=[.!?])\s+/)
      .reduce((acc, sent) => {
        if (!acc.length || acc[acc.length - 1].length > 120) acc.push(sent);
        else acc[acc.length - 1] += " " + sent;
        return acc;
      }, []);
  }

  (chunks.length ? chunks : ["Prepare and cook according to taste."]).forEach((text, idx) => {
    stepContainer.appendChild(
      createStepRowEl({ text, timerMinutes: extractTimerFromStep(text), tip: "" }, idx)
    );
  });

  autoCalculateNutrition(false);
  showToast(`Auto-filled "${meal.strMeal}" in metric units with nutrition!`);
}

/* ---------------------------------------------------------
   8. RENDERING FUNCTIONS (Zero-Emoji Liquid Glass UI)
   --------------------------------------------------------- */
function renderCategories() {
  const container = document.getElementById("category-pills");
  container.innerHTML = CATEGORIES.map((cat) => {
    const isActive = state.activeCategory === cat.id ? "active" : "";
    return `
      <button
        type="button"
        class="pill-btn ${isActive}"
        data-category="${escapeHtml(cat.id)}"
      >
        ${cat.icon ? `<span class="icon-svg" aria-hidden="true">${cat.icon}</span>` : ""}
        <span>${escapeHtml(cat.label)}</span>
      </button>
    `;
  }).join("");

  document.querySelectorAll("[data-dock]").forEach((btn) => {
    if (btn.dataset.dock === "all") {
      btn.classList.toggle("active", state.activeCategory !== "Favorites");
    } else if (btn.dataset.dock === "favorites") {
      btn.classList.toggle("active", state.activeCategory === "Favorites");
    }
  });
}

function updateViewModeUI() {
  const mode = VIEW_META[state.viewMode] ? state.viewMode : "big";
  const gridEl = document.getElementById("recipe-grid");
  gridEl.classList.remove("view-big", "view-small", "view-list");
  gridEl.classList.add(`view-${mode}`);

  const meta = VIEW_META[mode];
  document.getElementById("view-trigger-icon").innerHTML = meta.svg;
  document.getElementById("view-trigger-label").textContent = meta.label;

  document.querySelectorAll("#view-dropdown-menu .popover-item").forEach((item) => {
    const active = item.dataset.view === mode;
    item.classList.toggle("active", active);
    item.setAttribute("aria-checked", String(active));
  });
}

function closeViewDropdown() {
  const menu = document.getElementById("view-dropdown-menu");
  const btn = document.getElementById("view-dropdown-btn");
  if (menu && !menu.classList.contains("hidden")) {
    menu.classList.add("hidden");
    btn.setAttribute("aria-expanded", "false");
  }
}

function getFilteredRecipes() {
  const query = state.searchQuery.trim().toLowerCase();

  return state.recipes.filter((recipe) => {
    const totalMinutes = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);

    let matchesCategory = true;
    if (state.activeCategory === "Favorites") {
      matchesCategory = Boolean(recipe.favorite);
    } else if (state.activeCategory === "Quick") {
      matchesCategory = totalMinutes > 0 && totalMinutes <= 30;
    } else if (state.activeCategory !== "All") {
      matchesCategory =
        recipe.category === state.activeCategory ||
        (recipe.tags && recipe.tags.includes(state.activeCategory));
    }

    if (!matchesCategory) return false;
    if (!query) return true;

    const haystack = [
      recipe.title,
      recipe.description,
      recipe.category,
      ...(recipe.tags || []),
      ...(recipe.ingredients || []).map((i) => i.name)
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
}

function renderRecipeGrid() {
  const gridEl = document.getElementById("recipe-grid");
  const emptyEl = document.getElementById("empty-state");
  const countEl = document.getElementById("recipe-count");

  updateViewModeUI();

  const filtered = getFilteredRecipes();
  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "dish" : "dishes"}`;

  if (filtered.length === 0) {
    gridEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");

  gridEl.innerHTML = filtered
    .map((recipe) => {
      const totalMins = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
      const timerCount = (recipe.steps || []).filter((s) => s.timerMinutes > 0).length;
      const photoSrc = recipe.photo || DEFAULT_COVER;

      const currentServings = getEffectiveServings(recipe);
      const scaleFactor = currentServings / (recipe.servings || 1);
      const isScaled = currentServings !== recipe.servings;

      const nutritionHtml = state.settings.showCardNutrition
        ? renderNutritionTableHtml(recipe.nutrition)
        : "";

      let ingPreviewSection = "";
      if (state.settings.showCardIngredients) {
        const previewIngs = (recipe.ingredients || []).slice(0, 3);
        const extraCount = Math.max(0, (recipe.ingredients || []).length - 3);
        const chips = previewIngs
          .map((ing) => {
            const metricQty = formatMetricQuantity(ing.amount, ing.unit, scaleFactor);
            const shortName = ing.name.split("(")[0].split(",")[0].trim();
            return `<span class="ing-chip"><strong>${escapeHtml(metricQty)}</strong> ${escapeHtml(shortName)}</span>`;
          })
          .join("");

        ingPreviewSection = `
          <div class="card-ing-preview" aria-label="Scaled key ingredients">
            ${chips}
            ${extraCount > 0 ? `<span class="ing-chip-more">+${extraCount} more</span>` : ""}
          </div>
        `;
      }

      return `
        <article class="recipe-card liquid-glass" data-recipe-id="${escapeHtml(recipe.id)}">
          <div class="card-cover">
            <span class="card-category-tag">${escapeHtml(recipe.category || "Dish")}</span>
            <button
              type="button"
              class="fav-btn ${recipe.favorite ? "is-fav" : ""}"
              data-fav-id="${escapeHtml(recipe.id)}"
              aria-label="${recipe.favorite ? "Remove from favorites" : "Add to favorites"}"
              title="Toggle favorite"
            >
              ${recipe.favorite ? ICONS.heartFilled : ICONS.heartOutline}
            </button>
            <img
              src="${escapeHtml(photoSrc)}"
              alt="${escapeHtml(recipe.title)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='assets/default-dish.svg';"
            />
          </div>

          <div class="card-body">
            <h2 class="card-title">${escapeHtml(recipe.title)}</h2>
            <p class="card-desc">${escapeHtml(recipe.description || "")}</p>

            ${nutritionHtml}
            ${ingPreviewSection}

            <div class="card-meta">
              <div class="meta-left">
                <span class="meta-chip-inline">${ICONS.clock} ${totalMins}m</span>

                <div
                  class="card-servings-stepper ${isScaled ? "is-scaled" : ""}"
                  title="Adjust servings — ingredients rescale automatically!"
                >
                  <button
                    type="button"
                    class="card-step-btn"
                    data-card-scale="-1"
                    data-target-id="${escapeHtml(recipe.id)}"
                    aria-label="Decrease servings"
                  >−</button>
                  <span class="card-servings-text">
                    ${currentServings} ${currentServings === 1 ? "serving" : "servings"}
                  </span>
                  <button
                    type="button"
                    class="card-step-btn"
                    data-card-scale="1"
                    data-target-id="${escapeHtml(recipe.id)}"
                    aria-label="Increase servings"
                  >＋</button>
                </div>
              </div>

              ${
                timerCount > 0
                  ? `<span class="timer-pill">${ICONS.timer} ${timerCount} ${timerCount === 1 ? "timer" : "timers"}</span>`
                  : ""
              }
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ---------------------------------------------------------
   9. MODALS (Recipe Detail, Editor & Settings/Export)
   --------------------------------------------------------- */
function openRecipeModal(recipeId) {
  const recipe = state.recipes.find((r) => r.id === recipeId);
  if (!recipe) return;
  state.openRecipeId = recipeId;
  state.checkedIngredients = new Set();
  renderRecipeModal();
  document.getElementById("recipe-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeRecipeModal() {
  state.openRecipeId = null;
  document.getElementById("recipe-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

function openSettingsModal() {
  closeViewDropdown();
  syncSettingsControlsUI();
  document.getElementById("settings-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeSettingsModal() {
  document.getElementById("settings-modal").classList.add("hidden");
  if (!state.openRecipeId) document.body.style.overflow = "";
}

function renderRecipeModal() {
  const recipe = state.recipes.find((r) => r.id === state.openRecipeId);
  if (!recipe) return;

  const modalBody = document.getElementById("modal-body");
  const totalMins = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
  const currentServings = getEffectiveServings(recipe);
  const scaleFactor = currentServings / (recipe.servings || 1);
  const isScaled = currentServings !== recipe.servings;
  const photoSrc = recipe.photo || DEFAULT_COVER;

  const tagsHtml = (recipe.tags || [recipe.category])
    .filter(Boolean)
    .map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`)
    .join("");

  const ingredientsHtml = (recipe.ingredients || [])
    .map((ing, idx) => {
      const metricQty = formatMetricQuantity(ing.amount, ing.unit, scaleFactor);
      const isChecked = state.checkedIngredients.has(idx);
      return `
        <li class="ingredient-item ${isChecked ? "checked" : ""}">
          <input type="checkbox" data-ing-idx="${idx}" ${isChecked ? "checked" : ""} />
          <span>
            <strong class="ing-amount">${escapeHtml(metricQty)}</strong>
            ${escapeHtml(ing.name)}
          </span>
        </li>
      `;
    })
    .join("");

  const stepsHtml = (recipe.steps || [])
    .map(
      (step, idx) => `
      <li class="step-card">
        <div class="step-header">
          <span class="step-num">Step ${idx + 1}</span>
          ${
            step.timerMinutes > 0
              ? `<span class="step-timer-badge meta-chip-inline">${ICONS.timer} ${step.timerMinutes} min timer</span>`
              : ""
          }
        </div>
        <p class="step-text">${escapeHtml(step.text)}</p>
        ${
          step.tip
            ? `<div class="step-tip"><strong>Chef Tip:</strong> ${escapeHtml(step.tip)}</div>`
            : ""
        }
      </li>
    `
    )
    .join("");

  modalBody.innerHTML = `
    <div class="modal-hero">
      <img
        src="${escapeHtml(photoSrc)}"
        alt="${escapeHtml(recipe.title)}"
        onerror="this.onerror=null;this.src='assets/default-dish.svg';"
      />
    </div>

    <div class="modal-content">
      <div class="modal-action-bar">
        <button type="button" id="share-open-recipe-btn" class="glass-btn glass-btn-sm">
          ${ICONS.share} <span>Share PNG</span>
        </button>
        <button type="button" id="edit-open-recipe-btn" class="glass-btn glass-btn-sm">
          ${ICONS.edit} <span>Edit Recipe</span>
        </button>
        <button type="button" id="delete-open-recipe-btn" class="glass-btn glass-btn-sm glass-btn-danger" data-confirm="false">
          ${ICONS.trash} <span>Delete</span>
        </button>
      </div>

      <div class="modal-header-top">
        ${tagsHtml}
        <span class="metric-chip">Metric (g / kg / ml)</span>
      </div>

      <h2 id="modal-recipe-title" class="modal-title">${escapeHtml(recipe.title)}</h2>
      <p class="modal-desc">${escapeHtml(recipe.description || "")}</p>

      <div class="stats-strip">
        <div class="stat-box">
          <span class="stat-label">Prep Time</span>
          <span class="stat-value">${recipe.prepMinutes || 0} mins</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Cook Time</span>
          <span class="stat-value">${recipe.cookMinutes || 0} mins</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Total Time</span>
          <span class="stat-value">${totalMins} mins</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Servings</span>
          <div class="scaler-controls">
            <button type="button" class="scale-btn" data-scale="-1" aria-label="Decrease servings">−</button>
            <span class="stat-value">${currentServings}</span>
            <button type="button" class="scale-btn" data-scale="1" aria-label="Increase servings">＋</button>
            ${
              isScaled
                ? `<button type="button" class="scale-reset" data-scale="reset">Reset</button>`
                : ""
            }
          </div>
        </div>
      </div>

      <div class="modal-nutrition-wrap">
        ${renderNutritionTableHtml(recipe.nutrition)}
      </div>

      <button type="button" id="start-cook-mode-btn" class="btn-cook">
        ${ICONS.flame} <span>Start Guiding Cook Mode Assistant</span>
      </button>

      <div class="recipe-columns">
        <div>
          <h3 class="section-heading">
            <span>Ingredients</span>
            <span class="unit-note">${isScaled ? `Scaled to ${currentServings}` : "Metric"}</span>
          </h3>
          <ul class="ingredient-list">${ingredientsHtml}</ul>
        </div>

        <div>
          <h3 class="section-heading">Instructions (${recipe.steps.length} steps)</h3>
          <ol class="step-list">${stepsHtml}</ol>
        </div>
      </div>
    </div>
  `;
}

/* ---------------------------------------------------------
   10. RECIPE EDITOR, SMART INGREDIENT DROPDOWN & PDF/JSON EXPORT
   --------------------------------------------------------- */
function setEditorPhotoPreview(src, hintText) {
  const img = document.getElementById("editor-photo-preview");
  const clearBtn = document.getElementById("clear-photo-btn");
  const hint = document.getElementById("photo-status-hint");

  if (src) {
    img.src = src;
    clearBtn.classList.remove("hidden");
  } else {
    img.src = DEFAULT_COVER;
    clearBtn.classList.add("hidden");
  }
  if (hintText) hint.textContent = hintText;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read error"));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const maxW = 900;
        const maxH = 680;
        let { width, height } = img;
        if (width > maxW || height > maxH) {
          const ratio = Math.min(maxW / width, maxH / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        resolve({ dataUrl, kb: Math.round((dataUrl.length * 3) / 4 / 1024), width, height });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function closeAllIngredientDropdowns() {
  document.querySelectorAll(".ing-smart-dropdown").forEach((el) => el.classList.add("hidden"));
}

function renderIngredientSuggestions(inputEl, dropdownEl) {
  const q = inputEl.value.trim().toLowerCase();
  const matches = globalIngredientCatalog
    .filter((item) => !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
    .slice(0, 8);

  if (matches.length === 0) {
    dropdownEl.innerHTML = `<div class="smart-status-row">Custom ingredient "${escapeHtml(inputEl.value.trim())}" — press Tab or keep typing</div>`;
    dropdownEl.classList.remove("hidden");
    return;
  }

  dropdownEl.innerHTML = matches
    .map(
      (item) => `
      <button type="button" class="smart-item" data-pick-ing="${escapeHtml(item.name)}">
        <span class="smart-item-info">
          <strong>${escapeHtml(item.name)}</strong>
          <small>${escapeHtml(item.category)}${item.kcal != null ? ` • ${item.kcal} kcal / 100g` : ""}</small>
        </span>
        ${item.protein != null ? `<span class="smart-item-pill">${item.protein}g pro</span>` : ""}
      </button>
    `
    )
    .join("");
  dropdownEl.classList.remove("hidden");
}

function createIngredientRowEl(ing = {}) {
  const row = document.createElement("div");
  row.className = "ingredient-row-editor";
  const rawUnit = ing.unit && ing.unit !== "pcs" ? ing.unit : "g";
  const units = ["g", "kg", "ml", "L", "pinch"];
  const optionsHtml = units
    .map((u) => `<option value="${u}" ${u === rawUnit ? "selected" : ""}>${u}</option>`)
    .join("");

  row.innerHTML = `
    <input type="number" step="any" min="0" class="glass-input ing-amount-input" placeholder="250" value="${escapeHtml(ing.amount ?? "")}" aria-label="Amount" />
    <select class="glass-input ing-unit-input" aria-label="Metric unit">${optionsHtml}</select>
    <div class="ing-name-wrap">
      <input type="text" class="glass-input ing-name-input" placeholder="Search ingredient (e.g., chicken, garlic)..." value="${escapeHtml(ing.name || "")}" autocomplete="off" aria-label="Ingredient name" />
      <div class="smart-dropdown liquid-glass-strong ing-smart-dropdown hidden" role="listbox"></div>
    </div>
    <button type="button" class="remove-row-btn" data-remove-row aria-label="Remove ingredient">${ICONS.close}</button>
  `;
  return row;
}

function renumberStepRows() {
  document.querySelectorAll("#steps-builder .step-row-editor").forEach((row, i) => {
    const lbl = row.querySelector(".step-num");
    if (lbl) lbl.textContent = `Step ${i + 1}`;
  });
}

function createStepRowEl(step = {}, index = 0) {
  const row = document.createElement("div");
  row.className = "step-row-editor";
  row.innerHTML = `
    <div class="step-row-top">
      <span class="step-num">Step ${index + 1}</span>
      <button type="button" class="remove-row-btn" data-remove-row aria-label="Remove step">${ICONS.close}</button>
    </div>
    <textarea class="glass-input glass-textarea step-text-input" rows="2" placeholder="Describe this cooking step clearly...">${escapeHtml(step.text || "")}</textarea>
    <div class="step-row-extras">
      <input type="number" min="0" max="600" class="glass-input step-timer-input" placeholder="Timer (mins)" value="${step.timerMinutes > 0 ? escapeHtml(step.timerMinutes) : ""}" aria-label="Optional timer in minutes" />
      <input type="text" class="glass-input step-tip-input" placeholder="Optional chef tip..." value="${escapeHtml(step.tip || "")}" aria-label="Optional chef tip" />
    </div>
  `;
  return row;
}

function openEditorModal(recipeToEdit = null) {
  closeViewDropdown();
  closeRecipeModal();

  const titleEl = document.getElementById("editor-modal-title");
  const errorEl = document.getElementById("editor-error-msg");
  errorEl.classList.add("hidden");
  document.getElementById("dish-suggestions").classList.add("hidden");

  const isEdit = Boolean(recipeToEdit);
  titleEl.textContent = isEdit ? `Edit "${recipeToEdit.title}"` : "New Recipe";

  document.getElementById("edit-recipe-id").value = isEdit ? recipeToEdit.id : "";
  document.getElementById("recipe-title-input").value = isEdit ? recipeToEdit.title : "";
  document.getElementById("recipe-category-input").value = isEdit
    ? recipeToEdit.category || "Dinner"
    : "Dinner";
  document.getElementById("recipe-tags-input").value = isEdit
    ? (recipeToEdit.tags || []).join(", ")
    : "";
  document.getElementById("recipe-desc-input").value = isEdit ? recipeToEdit.description || "" : "";
  document.getElementById("recipe-prep-input").value = isEdit ? recipeToEdit.prepMinutes ?? 10 : 10;
  document.getElementById("recipe-cook-input").value = isEdit ? recipeToEdit.cookMinutes ?? 20 : 20;
  document.getElementById("recipe-servings-input").value = isEdit ? recipeToEdit.servings ?? 2 : 2;

  const nutri = isEdit && recipeToEdit.nutrition ? recipeToEdit.nutrition : {};
  document.getElementById("nutri-kcal-input").value = nutri.kcal ?? "";
  document.getElementById("nutri-protein-input").value = nutri.protein ?? "";
  document.getElementById("nutri-fat-input").value = nutri.fat ?? "";
  document.getElementById("nutri-carbs-input").value = nutri.carbs ?? "";
  document.getElementById("nutri-sugar-input").value = nutri.sugar ?? "";
  document.getElementById("nutrition-calc-status").textContent =
    "Automatically estimated from your metric ingredients divided by servings. You can still fine-tune any number.";

  const existingPhoto = isEdit ? recipeToEdit.photo || "" : "";
  state.editorPhotoData = existingPhoto.startsWith("data:") ? existingPhoto : "";
  document.getElementById("photo-file-input").value = "";
  document.getElementById("photo-url-input").value =
    existingPhoto && !existingPhoto.startsWith("data:") ? existingPhoto : "";
  setEditorPhotoPreview(
    existingPhoto,
    state.editorPhotoData
      ? "Using saved compressed dish photo."
      : "Uploaded photos are automatically resized & compressed for fast local storage."
  );

  const ingContainer = document.getElementById("ingredients-builder");
  ingContainer.innerHTML = "";
  const ingList =
    isEdit && recipeToEdit.ingredients?.length
      ? recipeToEdit.ingredients
      : [{ unit: "g" }, { unit: "ml" }];
  ingList.forEach((ing) => ingContainer.appendChild(createIngredientRowEl(ing)));

  const stepContainer = document.getElementById("steps-builder");
  stepContainer.innerHTML = "";
  const stepList = isEdit && recipeToEdit.steps?.length ? recipeToEdit.steps : [{}, {}];
  stepList.forEach((st, idx) => stepContainer.appendChild(createStepRowEl(st, idx)));

  document.getElementById("editor-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeEditorModal() {
  document.getElementById("dish-suggestions").classList.add("hidden");
  closeAllIngredientDropdowns();
  document.getElementById("editor-modal").classList.add("hidden");
  if (!state.openRecipeId) document.body.style.overflow = "";
}

function handleRecipeFormSubmit(e) {
  e.preventDefault();
  const errorEl = document.getElementById("editor-error-msg");
  const showError = (msg) => {
    errorEl.textContent = msg;
    errorEl.classList.remove("hidden");
  };

  const editId = document.getElementById("edit-recipe-id").value.trim();
  const title = document.getElementById("recipe-title-input").value.trim();
  if (!title) {
    showError("Please enter a dish name before saving.");
    document.getElementById("recipe-title-input").focus();
    return;
  }

  const ingredients = [];
  document.querySelectorAll("#ingredients-builder .ingredient-row-editor").forEach((row) => {
    const rawAmount = row.querySelector(".ing-amount-input").value.trim();
    const unit = row.querySelector(".ing-unit-input").value;
    const name = row.querySelector(".ing-name-input").value.trim();
    if (name) {
      ingredients.push({
        amount: rawAmount !== "" ? Number(rawAmount) : 0,
        unit,
        name
      });
    }
  });
  if (ingredients.length === 0) {
    showError("Please add at least one ingredient.");
    return;
  }

  const steps = [];
  document.querySelectorAll("#steps-builder .step-row-editor").forEach((row) => {
    const text = row.querySelector(".step-text-input").value.trim();
    const timerVal = Number(row.querySelector(".step-timer-input").value) || 0;
    const tip = row.querySelector(".step-tip-input").value.trim();
    if (text) steps.push({ text, timerMinutes: Math.max(0, Math.round(timerVal)), tip });
  });
  if (steps.length === 0) {
    showError("Please add at least one cooking step.");
    return;
  }

  // If user left nutrition blank, auto-calculate before saving!
  const kcalEl = document.getElementById("nutri-kcal-input");
  if (!kcalEl.value.trim()) autoCalculateNutrition(false);

  const kcal = kcalEl.value.trim();
  const protein = document.getElementById("nutri-protein-input").value.trim();
  const fat = document.getElementById("nutri-fat-input").value.trim();
  const carbs = document.getElementById("nutri-carbs-input").value.trim();
  const sugar = document.getElementById("nutri-sugar-input").value.trim();

  const hasNutrition = [kcal, protein, fat, carbs, sugar].some((v) => v !== "");
  const nutrition = hasNutrition
    ? {
        kcal: Number(kcal) || 0,
        protein: Number(protein) || 0,
        fat: Number(fat) || 0,
        carbs: Number(carbs) || 0,
        sugar: Number(sugar) || 0
      }
    : null;

  const category = document.getElementById("recipe-category-input").value;
  const rawTags = document
    .getElementById("recipe-tags-input")
    .value.split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const tags = Array.from(new Set([category, ...rawTags]));

  const photoUrl = document.getElementById("photo-url-input").value.trim();
  const photo = state.editorPhotoData || photoUrl || "";

  const existing = editId ? state.recipes.find((r) => r.id === editId) : null;
  const recipePayload = {
    id: existing ? existing.id : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    description: document.getElementById("recipe-desc-input").value.trim(),
    category,
    tags,
    prepMinutes: Math.max(0, Number(document.getElementById("recipe-prep-input").value) || 0),
    cookMinutes: Math.max(0, Number(document.getElementById("recipe-cook-input").value) || 0),
    servings: Math.max(1, Number(document.getElementById("recipe-servings-input").value) || 2),
    favorite: existing ? Boolean(existing.favorite) : false,
    photo,
    nutrition,
    ingredients,
    steps
  };

  if (existing) {
    const idx = state.recipes.findIndex((r) => r.id === existing.id);
    state.recipes[idx] = recipePayload;
    delete state.customServings[existing.id];
  } else {
    state.recipes.unshift(recipePayload);
  }

  if (!saveRecipes()) return;
  closeEditorModal();
  renderRecipeGrid();
  showToast(existing ? `Updated "${recipePayload.title}"` : `Saved "${recipePayload.title}" to FireRecipe!`);
}

function deleteRecipeById(recipeId) {
  const rec = state.recipes.find((r) => r.id === recipeId);
  if (!rec) return;
  state.recipes = state.recipes.filter((r) => r.id !== recipeId);
  delete state.customServings[recipeId];
  saveRecipes();
  closeRecipeModal();
  renderRecipeGrid();
  showToast(`Deleted "${rec.title}"`);
}

/* --- SHARE RECIPE AS PNG VIA NATIVE DEVICE SHARE MENU --- */
function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function measureWrappedLines(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length >= maxLines - 1) {
        lines.push(words.slice(i).join(" "));
        return lines;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function shareRecipeAsPng(recipe) {
  if (!recipe) return;
  showToast("Generating shareable recipe PNG...");

  const scaleFactor = getEffectiveServings(recipe) / (recipe.servings || 1);
  const currentServings = getEffectiveServings(recipe);
  const ingredients = (recipe.ingredients || []).slice(0, 14);
  const steps = (recipe.steps || []).slice(0, 10);

  // Measure dynamic canvas height so ALL ingredients AND cooking steps fit beautifully!
  const tempCanvas = document.createElement("canvas");
  const tctx = tempCanvas.getContext("2d");
  tctx.font = "700 56px Georgia, serif";
  const titleLines = measureWrappedLines(tctx, recipe.title, 864, 2);

  tctx.font = "500 24px -apple-system, BlinkMacSystemFont, sans-serif";
  const stepLayouts = steps.map((st) => {
    const txt = st.timerMinutes > 0 ? `${st.text} (${st.timerMinutes} min)` : st.text;
    return measureWrappedLines(tctx, txt, 800, 5);
  });

  let estHeight = 175 + titleLines.length * 66 + 68; // header + title + meta
  if (recipe.nutrition) estHeight += 156;
  estHeight += 54 + ingredients.length * 38 + 38; // ingredients
  estHeight += 56 + stepLayouts.reduce((sum, lines) => sum + Math.max(46, lines.length * 32 + 22), 0); // steps
  estHeight += 110; // footer + bottom frame padding
  const canvasHeight = Math.max(1280, Math.min(3200, estHeight));

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");

  // Warm editorial background
  const bg = ctx.createLinearGradient(0, 0, 1080, canvasHeight);
  bg.addColorStop(0, "#24140e");
  bg.addColorStop(0.5, "#170d09");
  bg.addColorStop(1, "#0f0806");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, canvasHeight);

  // Subtle warm radial glow
  const glow = ctx.createRadialGradient(540, 260, 40, 540, 260, 600);
  glow.addColorStop(0, "rgba(232, 108, 48, 0.34)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 920);

  // Rounded glass card frame
  ctx.fillStyle = "rgba(255, 248, 242, 0.08)";
  ctx.strokeStyle = "rgba(255, 224, 198, 0.25)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(56, 56, 968, canvasHeight - 112, 44);
  ctx.fill();
  ctx.stroke();

  // Brand Header
  ctx.fillStyle = "#f2915c";
  ctx.font = "700 26px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("FIRERECIPE  •  " + (recipe.category || "DISH").toUpperCase(), 108, 132);

  // Dish Title
  ctx.fillStyle = "#fff6ee";
  ctx.font = "700 56px Georgia, serif";
  let cursorY = 204;
  titleLines.forEach((ln) => {
    ctx.fillText(ln, 108, cursorY);
    cursorY += 66;
  });

  // Meta Line
  ctx.fillStyle = "#d9c2b2";
  ctx.font = "600 26px -apple-system, BlinkMacSystemFont, sans-serif";
  const totalMins = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
  ctx.fillText(`Total ${totalMins} mins   •   ${currentServings} servings   •   Metric`, 108, cursorY + 14);
  cursorY += 68;

  // Nutrition Bar
  if (recipe.nutrition) {
    const n = recipe.nutrition;
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.beginPath();
    ctx.roundRect(108, cursorY, 864, 110, 24);
    ctx.fill();

    const cols = [
      { l: "KCAL", v: `${n.kcal}` },
      { l: "PROTEIN", v: `${n.protein}g` },
      { l: "FAT", v: `${n.fat}g` },
      { l: "CARBS", v: `${n.carbs}g` },
      { l: "SUGAR", v: `${n.sugar}g` }
    ];
    cols.forEach((c, i) => {
      const cx = 194 + i * 173;
      ctx.textAlign = "center";
      ctx.fillStyle = i === 0 ? "#ff925c" : "#fff5ec";
      ctx.font = "800 34px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(c.v, cx, cursorY + 52);
      ctx.fillStyle = "#bca697";
      ctx.font = "700 17px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(c.l, cx, cursorY + 82);
    });
    ctx.textAlign = "left";
    cursorY += 156;
  }

  // Ingredients Section
  ctx.fillStyle = "#f2915c";
  ctx.font = "800 23px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("INGREDIENTS", 108, cursorY);
  cursorY += 42;

  ctx.font = "500 25px -apple-system, BlinkMacSystemFont, sans-serif";
  ingredients.forEach((ing) => {
    const qty = formatMetricQuantity(ing.amount, ing.unit, scaleFactor);
    ctx.fillStyle = "#ffb082";
    ctx.fillText(qty, 108, cursorY);
    ctx.fillStyle = "#f5eae0";
    ctx.fillText(ing.name.slice(0, 44), 255, cursorY);
    cursorY += 38;
  });

  // Cooking Steps Section
  cursorY += 32;
  ctx.strokeStyle = "rgba(255, 224, 198, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(108, cursorY - 18);
  ctx.lineTo(972, cursorY - 18);
  ctx.stroke();

  ctx.fillStyle = "#f2915c";
  ctx.font = "800 23px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("COOKING STEPS", 108, cursorY + 18);
  cursorY += 56;

  stepLayouts.forEach((lines, idx) => {
    // Terracotta numbered step badge
    ctx.fillStyle = "rgba(232, 108, 48, 0.9)";
    ctx.beginPath();
    ctx.arc(128, cursorY - 8, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 20px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(idx + 1), 128, cursorY - 1);
    ctx.textAlign = "left";

    // Step instruction lines
    ctx.fillStyle = "#f2e7dc";
    ctx.font = "500 24px -apple-system, BlinkMacSystemFont, sans-serif";
    lines.forEach((ln) => {
      ctx.fillText(ln, 166, cursorY);
      cursorY += 32;
    });
    cursorY += 20;
  });

  // Footer
  ctx.fillStyle = "rgba(255, 224, 198, 0.55)";
  ctx.font = "600 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Ignite Every Dish. Master Every Step. — FireRecipe", 108, canvasHeight - 92);

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const safeName = recipe.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "recipe";
    const file = new File([blob], `${safeName}-firerecipe.png`, { type: "image/png" });

    // Try Native Device Share Menu first (iOS/Android/macOS Safari/Chrome)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: recipe.title,
          text: `Check out "${recipe.title}" from FireRecipe!`
        });
        showToast("Shared recipe PNG!");
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    // Fallback: Download PNG directly so desktop browsers still get it instantly
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Saved "${file.name}" (native share menu opens on mobile devices)`);
  }, "image/png");
}

/* --- EXPORT AS PRINTABLE PDF COOKBOOK & JSON BACKUP (Uses Searchable Selection) --- */
function exportCookbookPdf() {
  const selected = getSelectedExportRecipes();
  if (selected.length === 0) {
    showToast("Select at least 1 dish to export.");
    return;
  }
  const win = window.open("", "_blank");
  if (!win) {
    showToast("Please allow pop-ups to open the printable PDF cookbook view.");
    return;
  }

  const dishesHtml = selected
    .map((r) => {
      const ings = (r.ingredients || [])
        .map((i) => `<li><strong>${escapeHtml(formatMetricQuantity(i.amount, i.unit, 1))}</strong> ${escapeHtml(i.name)}</li>`)
        .join("");
      const steps = (r.steps || [])
        .map((s) => `<li>${escapeHtml(s.text)}${s.timerMinutes ? ` <em>(${s.timerMinutes} min)</em>` : ""}</li>`)
        .join("");
      const n = r.nutrition;
      const nutriLine = n
        ? `<p class="nutri"><strong>Nutrition / serving:</strong> ${n.kcal} kcal · Protein ${n.protein}g · Fat ${n.fat}g · Carbs ${n.carbs}g · Sugar ${n.sugar}g</p>`
        : "";
      return `
        <article class="pdf-dish">
          <h2>${escapeHtml(r.title)}</h2>
          <p class="meta">${escapeHtml(r.category)} · Prep ${r.prepMinutes || 0}m · Cook ${r.cookMinutes || 0}m · ${r.servings} servings</p>
          ${nutriLine}
          <div class="cols">
            <div><h3>Ingredients</h3><ul>${ings}</ul></div>
            <div><h3>Steps</h3><ol>${steps}</ol></div>
          </div>
        </article>
      `;
    })
    .join("");

  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>FireRecipe Cookbook</title>
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#221b18;padding:32px;max-width:820px;margin:0 auto;line-height:1.5}
    h1{margin:0 0 4px;font-size:28px;color:#c85a32}
    .sub{color:#665850;margin:0 0 28px}
    .pdf-dish{border-top:2px solid #eadfd4;padding:22px 0;page-break-inside:avoid}
    .pdf-dish h2{margin:0 0 6px}
    .meta,.nutri{font-size:13px;color:#5c4e46;margin:4px 0}
    .cols{display:grid;grid-template-columns:1fr 1.5fr;gap:24px;margin-top:14px}
    ul,ol{padding-left:20px;margin:6px 0} li{margin-bottom:5px;font-size:14px}
  </style></head><body>
    <h1>FireRecipe Personal Cookbook</h1>
    <p class="sub">Ignite Every Dish. Master Every Step. (${selected.length} selected ${selected.length === 1 ? "dish" : "dishes"})</p>
    ${dishesHtml}
    <script>window.onload=function(){window.print();};</script>
  </body></html>`);
  win.document.close();
}

function exportBackupJson() {
  const selected = getSelectedExportRecipes();
  if (selected.length === 0) {
    showToast("Select at least 1 dish to export.");
    return;
  }
  const payload = {
    app: "FireRecipe",
    version: 3,
    exportedAt: new Date().toISOString(),
    recipes: selected,
    settings: state.settings
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `FireRecipe-Export-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${selected.length} ${selected.length === 1 ? "dish" : "dishes"} to .json`);
}

function handleImportJsonFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.recipes) ? parsed.recipes : null;
      if (!list || !list.length) {
        showToast("That file doesn't contain valid FireRecipe dishes.");
        return;
      }
      const existingIds = new Set(state.recipes.map((r) => r.id));
      let added = 0;
      list.forEach((r) => {
        if (r && r.title && Array.isArray(r.ingredients) && Array.isArray(r.steps)) {
          const item = existingIds.has(r.id)
            ? { ...r, id: `rec-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }
            : r;
          state.recipes.unshift(item);
          added++;
        }
      });
      saveRecipes();
      renderRecipeGrid();
      updateBackupStats();
      showToast(`Imported ${added} ${added === 1 ? "dish" : "dishes"} into your cookbook!`);
    } catch (_) {
      showToast("Invalid JSON backup file.");
    }
  };
  reader.readAsText(file);
}

function restoreStarterRecipes() {
  const existingIds = new Set(state.recipes.map((r) => r.id));
  let restored = 0;
  STARTER_RECIPES.forEach((starter) => {
    if (!existingIds.has(starter.id)) {
      state.recipes.push(JSON.parse(JSON.stringify(starter)));
      restored++;
    }
  });
  if (restored === 0) {
    showToast("All 3 built-in starter dishes are already in your cookbook.");
    return;
  }
  saveRecipes();
  renderRecipeGrid();
  updateBackupStats();
  showToast(`Restored ${restored} starter ${restored === 1 ? "dish" : "dishes"}!`);
}

/* ---------------------------------------------------------
   11. RETRO COZY KITCHEN RADIO (YouTube IFrame API + Visualizer)
   --------------------------------------------------------- */
const radioState = {
  idx: 0,
  playing: false,
  volume: 65,
  ytReady: false,
  ytPlayer: null,
  vizRaf: null
};

function ensureYouTubeApiLoaded() {
  if (window.YT && window.YT.Player) {
    createYtRadioPlayer();
    return;
  }
  if (document.getElementById("yt-iframe-api-script")) return;
  const tag = document.createElement("script");
  tag.id = "yt-iframe-api-script";
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
  window.onYouTubeIframeAPIReady = () => createYtRadioPlayer();
}

function createYtRadioPlayer() {
  if (radioState.ytPlayer || !window.YT || !window.YT.Player) return;
  const st = RADIO_STATIONS[radioState.idx];
  radioState.ytPlayer = new window.YT.Player("yt-radio-host", {
    height: "1",
    width: "1",
    videoId: st.id,
    playerVars: {
      autoplay: 0,
      controls: 0,
      loop: 1,
      playlist: st.id,
      playsinline: 1
    },
    events: {
      onReady: (ev) => {
        radioState.ytReady = true;
        ev.target.setVolume(radioState.volume);
        if (radioState.playing) ev.target.playVideo();
      },
      onStateChange: (ev) => {
        if (ev.data === window.YT.PlayerState.PLAYING) {
          radioState.playing = true;
          syncRadioUI();
        } else if (ev.data === window.YT.PlayerState.PAUSED) {
          radioState.playing = false;
          syncRadioUI();
        }
      }
    }
  });
}

function renderRadioPresets() {
  const container = document.getElementById("radio-station-list");
  if (!container) return;
  container.innerHTML = RADIO_STATIONS.map(
    (st, i) => `
    <button type="button" class="radio-preset-btn ${i === radioState.idx ? "active" : ""}" data-radio-station="${i}">
      <span>${escapeHtml(st.name)}</span>
      <span>${escapeHtml(st.freq)}</span>
    </button>
  `
  ).join("");
}

function syncRadioUI() {
  const st = RADIO_STATIONS[radioState.idx];
  document.getElementById("radio-mini-freq").textContent = st.freq;
  document.getElementById("radio-station-name").textContent = st.name;
  document.getElementById("radio-station-sub").textContent = st.sub;
  document.getElementById("radio-needle").style.left = `${st.needle}%`;

  const ledMini = document.getElementById("radio-led");
  const ledMain = document.getElementById("radio-power-led");
  ledMini.classList.toggle("is-playing", radioState.playing);
  ledMain.classList.toggle("is-playing", radioState.playing);

  const playIcon = document.getElementById("radio-play-icon");
  playIcon.innerHTML = radioState.playing
    ? `<rect x="6" y="4" width="4.5" height="16" rx="1"></rect><rect x="13.5" y="4" width="4.5" height="16" rx="1"></rect>`
    : `<polygon points="6 4 20 12 6 20 6 4"></polygon>`;

  renderRadioPresets();
}

function toggleRadioPlayback() {
  ensureYouTubeApiLoaded();
  radioState.playing = !radioState.playing;
  if (radioState.ytReady && radioState.ytPlayer) {
    if (radioState.playing) radioState.ytPlayer.playVideo();
    else radioState.ytPlayer.pauseVideo();
  }
  syncRadioUI();
}

function tuneRadioStation(newIdx) {
  ensureYouTubeApiLoaded();
  radioState.idx = (newIdx + RADIO_STATIONS.length) % RADIO_STATIONS.length;
  const st = RADIO_STATIONS[radioState.idx];
  radioState.playing = true;
  if (radioState.ytReady && radioState.ytPlayer) {
    radioState.ytPlayer.loadVideoById({ videoId: st.id });
    radioState.ytPlayer.setVolume(radioState.volume);
    radioState.ytPlayer.playVideo();
  }
  syncRadioUI();
  showToast(`Tuned to ${st.freq} FM — ${st.name}`);
}

function startRadioVisualizer() {
  const canvas = document.getElementById("radio-visualizer");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const bars = 24;
  const heights = Array.from({ length: bars }, () => 4);

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle vintage CRT phosphor grid lines
    ctx.strokeStyle = "rgba(255, 190, 100, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const t = performance.now() * 0.005;
    const volScale = radioState.volume / 100;
    const bw = (w - 16) / bars;

    for (let i = 0; i < bars; i++) {
      const target = radioState.playing
        ? (6 + (Math.sin(t * 1.9 + i * 0.6) * 0.5 + 0.5) * 26 + (Math.cos(t * 3.1 + i * 1.2) * 0.5 + 0.5) * 10) *
          Math.max(0.2, volScale)
        : 3 + Math.sin(t * 0.6 + i * 0.5) * 1.2;

      heights[i] += (target - heights[i]) * 0.22;
      const bh = Math.max(2, Math.min(h - 6, heights[i]));
      const bx = 8 + i * bw + 1.5;
      const by = h - bh - 3;

      const grad = ctx.createLinearGradient(0, h, 0, by);
      grad.addColorStop(0, "#d95b26");
      grad.addColorStop(0.65, "#ffa73b");
      grad.addColorStop(1, "#ffe596");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, by, Math.max(2, bw - 3), bh, 2);
      ctx.fill();
    }

    radioState.vizRaf = requestAnimationFrame(draw);
  }
  cancelAnimationFrame(radioState.vizRaf);
  radioState.vizRaf = requestAnimationFrame(draw);
}

function initCozyRadio() {
  syncRadioUI();
  startRadioVisualizer();

  const miniBtn = document.getElementById("radio-mini-btn");
  const expanded = document.getElementById("radio-expanded");
  const collapseBtn = document.getElementById("radio-collapse-btn");

  miniBtn.addEventListener("click", () => {
    ensureYouTubeApiLoaded();
    miniBtn.classList.add("hidden");
    expanded.classList.remove("hidden");
  });

  collapseBtn.addEventListener("click", () => {
    expanded.classList.add("hidden");
    miniBtn.classList.remove("hidden");
  });

  document.getElementById("radio-play-btn").addEventListener("click", toggleRadioPlayback);
  document.getElementById("radio-prev-btn").addEventListener("click", () => tuneRadioStation(radioState.idx - 1));
  document.getElementById("radio-next-btn").addEventListener("click", () => tuneRadioStation(radioState.idx + 1));

  document.getElementById("radio-volume-slider").addEventListener("input", (e) => {
    radioState.volume = Number(e.target.value);
    if (radioState.ytReady && radioState.ytPlayer) {
      radioState.ytPlayer.setVolume(radioState.volume);
    }
  });

  document.getElementById("radio-station-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-radio-station]");
    if (!btn) return;
    tuneRadioStation(Number(btn.dataset.radioStation));
  });
}

/* ---------------------------------------------------------
   11B. MILESTONE 3: FULL-SCREEN GUIDING COOK MODE ASSISTANT
   - Phase 1: Ingredient Prep Checklist (Mise en Place)
   - Phase 2: Big Step-by-Step Cards + Chef Tip + Read-Aloud Voice
   - Floating Multi-Timers Bar + Web Audio Kitchen Bell Chime
   - High-Contrast Kitchen Dark Mode Toggle + Screen Wake Lock
   --------------------------------------------------------- */
const cookState = {
  recipe: null,
  stepIndex: -1, // -1 = Prep checklist, 0..n-1 = Steps, n = Completed!
  prepChecked: new Set(),
  timers: [], // { id, label, totalSec, remainingSec, running, done }
  tickInterval: null,
  darkMode: false,
  speaking: false
};

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function stopSpeech() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  cookState.speaking = false;
  const lbl = document.getElementById("cook-voice-label");
  const btn = document.getElementById("cook-voice-btn");
  if (lbl) lbl.textContent = "Read";
  if (btn) btn.classList.remove("is-active");
}

function speakCurrentCookStep() {
  if (!("speechSynthesis" in window) || !cookState.recipe) {
    showToast("Read-aloud voice isn't available in this browser.");
    return;
  }

  if (cookState.speaking) {
    stopSpeech();
    return;
  }

  const r = cookState.recipe;
  let textToRead = "";
  if (cookState.stepIndex === -1) {
    textToRead = `Prep checklist for ${r.title}. Gather ${r.ingredients.length} metric ingredients before starting step one.`;
  } else if (cookState.stepIndex < r.steps.length) {
    const st = r.steps[cookState.stepIndex];
    textToRead = `Step ${cookState.stepIndex + 1}. ${st.text}`;
    if (st.tip) textToRead += ` Chef tip: ${st.tip}`;
  } else {
    textToRead = `Congratulations! ${r.title} is ready to serve. Enjoy your meal!`;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(textToRead);
  utter.rate = 0.96;
  utter.onstart = () => {
    cookState.speaking = true;
    const lbl = document.getElementById("cook-voice-label");
    const btn = document.getElementById("cook-voice-btn");
    if (lbl) lbl.textContent = "Stop";
    if (btn) btn.classList.add("is-active");
  };
  utter.onend = () => stopSpeech();
  utter.onerror = () => stopSpeech();
  window.speechSynthesis.speak(utter);
}

function ensureCookTimerLoop() {
  if (cookState.tickInterval) return;
  cookState.tickInterval = setInterval(() => {
    let anyChanged = false;
    let anyRunning = false;

    cookState.timers.forEach((t) => {
      if (t.running && !t.done) {
        anyRunning = true;
        t.remainingSec = Math.max(0, t.remainingSec - 1);
        anyChanged = true;
        if (t.remainingSec === 0) {
          t.running = false;
          t.done = true;
          if (state.settings.timerSound) playKitchenChime();
          showToast(`Timer finished: ${t.label}`);
        }
      }
    });

    if (anyChanged) renderCookTimersBar();
    if (!anyRunning) {
      clearInterval(cookState.tickInterval);
      cookState.tickInterval = null;
    }
  }, 1000);
}

function addCookTimer(label, minutes) {
  const secs = Math.max(10, Math.round(minutes * 60));
  cookState.timers.push({
    id: `tm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    label,
    totalSec: secs,
    remainingSec: secs,
    running: true,
    done: false
  });
  ensureCookTimerLoop();
  renderCookTimersBar();
  showToast(`Started ${minutes}m timer for ${label}`);
}

function renderCookTimersBar() {
  const bar = document.getElementById("cook-timers-bar");
  if (!bar) return;

  if (cookState.timers.length === 0) {
    bar.classList.add("hidden");
    bar.innerHTML = "";
    return;
  }

  bar.classList.remove("hidden");
  bar.innerHTML = cookState.timers
    .map(
      (t) => `
      <div class="cook-timer-pill ${t.done ? "is-done" : ""}" data-timer-id="${escapeHtml(t.id)}">
        <span class="timer-pill-label">${escapeHtml(t.label)}</span>
        <span class="timer-pill-clock">${t.done ? "DONE" : formatClock(t.remainingSec)}</span>
        ${
          !t.done
            ? `<button type="button" class="timer-mini-btn" data-timer-action="toggle">${t.running ? "Pause" : "Resume"}</button>
               <button type="button" class="timer-mini-btn" data-timer-action="plus">+1m</button>`
            : ""
        }
        <button type="button" class="timer-mini-btn" data-timer-action="remove" aria-label="Remove timer">✕</button>
      </div>
    `
    )
    .join("");
}

function openCookMode(recipe) {
  if (!recipe) return;
  cookState.recipe = recipe;
  cookState.stepIndex = -1; // Always begin with Prep Checklist (Mise en Place)
  cookState.prepChecked = new Set();
  cookState.darkMode = document.documentElement.getAttribute("data-theme") === "dark";

  closeRecipeModal();
  const overlay = document.getElementById("cook-mode-overlay");
  overlay.classList.remove("hidden");
  overlay.classList.toggle("cook-dark", cookState.darkMode);
  document.getElementById("cook-dark-toggle-btn").classList.toggle("is-active", cookState.darkMode);
  document.getElementById("cook-dish-title").textContent = recipe.title;
  document.body.style.overflow = "hidden";

  syncWakeLock();
  renderCookMode();
  renderCookTimersBar();
}

function closeCookMode() {
  stopSpeech();
  clearInterval(cookState.tickInterval);
  cookState.tickInterval = null;
  document.getElementById("cook-mode-overlay").classList.add("hidden");
  document.body.style.overflow = "";
}

function renderCookMode() {
  const r = cookState.recipe;
  if (!r) return;

  const totalSteps = (r.steps || []).length;
  const idx = cookState.stepIndex;
  const phaseBadge = document.getElementById("cook-phase-badge");
  const progressFill = document.getElementById("cook-progress-fill");
  const body = document.getElementById("cook-mode-body");
  const footer = document.getElementById("cook-mode-footer");

  const currentServings = getEffectiveServings(r);
  const scaleFactor = currentServings / (r.servings || 1);

  if (idx === -1) {
    // PHASE 1: INGREDIENT PREP CHECKLIST (Mise en Place)
    phaseBadge.textContent = "Prep";
    progressFill.style.width = "8%";

    const readyCount = cookState.prepChecked.size;
    const totalIng = (r.ingredients || []).length;
    const itemsHtml = (r.ingredients || [])
      .map((ing, i) => {
        const checked = cookState.prepChecked.has(i);
        const qty = formatMetricQuantity(ing.amount, ing.unit, scaleFactor);
        return `
          <li class="cook-prep-item ${checked ? "checked" : ""}" data-prep-idx="${i}">
            <input type="checkbox" ${checked ? "checked" : ""} aria-label="Mark ${escapeHtml(ing.name)} ready" />
            <span><strong class="ing-amount">${escapeHtml(qty)}</strong> ${escapeHtml(ing.name)}</span>
          </li>
        `;
      })
      .join("");

    body.innerHTML = `
      <div class="cook-stage-card liquid-glass">
        <div class="cook-prep-head">
          <div>
            <h3>Ingredient Prep Checklist</h3>
            <p class="cook-prep-sub">${readyCount} of ${totalIng} ready • Scaled for ${currentServings} ${currentServings === 1 ? "serving" : "servings"}</p>
          </div>
          <div class="card-servings-stepper" title="Adjust servings">
            <button type="button" class="card-step-btn" data-cook-scale="-1" aria-label="Decrease servings">−</button>
            <span class="card-servings-text">${currentServings} servings</span>
            <button type="button" class="card-step-btn" data-cook-scale="1" aria-label="Increase servings">＋</button>
          </div>
        </div>
        <ul class="cook-prep-list">${itemsHtml}</ul>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="glass-btn cook-nav-btn" data-cook-nav="exit">Back to Recipe</button>
      <button type="button" class="glass-btn glass-btn-accent cook-nav-btn" data-cook-nav="next">
        ${ICONS.flame} <span>Begin Step 1</span>
      </button>
    `;
  } else if (idx < totalSteps) {
    // PHASE 2: BIG STEP-BY-STEP CARD
    const step = r.steps[idx];
    const pct = Math.round(((idx + 1) / totalSteps) * 100);
    phaseBadge.textContent = `Step ${idx + 1}/${totalSteps}`;
    progressFill.style.width = `${pct}%`;

    const dotsHtml = r.steps
      .map((_, sIdx) => {
        const cls = sIdx === idx ? "active" : sIdx < idx ? "done" : "";
        return `<button type="button" class="cook-dot ${cls}" data-cook-jump="${sIdx}" aria-label="Go to step ${sIdx + 1}">${sIdx + 1}</button>`;
      })
      .join("");

    body.innerHTML = `
      <div class="cook-stage-card liquid-glass">
        <div class="cook-step-meta">
          <span class="cook-step-kicker">Step ${idx + 1} of ${totalSteps}</span>
          <div class="cook-step-dots" aria-label="Jump to step">${dotsHtml}</div>
        </div>

        <p class="cook-big-text">${escapeHtml(step.text)}</p>

        ${
          step.tip
            ? `<div class="cook-tip-card"><strong>Chef Tip:</strong> ${escapeHtml(step.tip)}</div>`
            : ""
        }

        <div class="cook-timer-launch-row">
          ${
            step.timerMinutes > 0
              ? `<button type="button" class="glass-btn glass-btn-accent" data-start-timer="${step.timerMinutes}" data-timer-label="Step ${idx + 1}">
                   ${ICONS.timer} <span>Start ${step.timerMinutes} min Timer</span>
                 </button>`
              : ""
          }
          <button type="button" class="glass-btn cook-quick-timer" data-start-timer="1" data-timer-label="Step ${idx + 1}">+1m Timer</button>
          <button type="button" class="glass-btn cook-quick-timer" data-start-timer="3" data-timer-label="Step ${idx + 1}">+3m Timer</button>
          <button type="button" class="glass-btn cook-quick-timer" data-start-timer="5" data-timer-label="Step ${idx + 1}">+5m Timer</button>
        </div>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="glass-btn cook-nav-btn" data-cook-nav="prev">
        ${idx === 0 ? "Prep Checklist" : "Previous Step"}
      </button>
      <button type="button" class="glass-btn glass-btn-accent cook-nav-btn" data-cook-nav="next">
        ${idx === totalSteps - 1 ? "Finish Dish" : "Next Step"}
      </button>
    `;

    if (state.settings.autoReadVoice) {
      speakCurrentCookStep();
    }
  } else {
    // PHASE 3: COMPLETION CELEBRATION
    phaseBadge.textContent = "Done";
    progressFill.style.width = "100%";

    body.innerHTML = `
      <div class="cook-stage-card cook-done-card liquid-glass">
        <img src="assets/logo-3d.svg?v=10" alt="FireRecipe" class="cook-done-logo" />
        <h3>Dish Complete!</h3>
        <p class="cook-prep-sub"><strong>${escapeHtml(r.title)}</strong> is ready to plate and enjoy. Great cooking!</p>
        <div class="cook-timer-launch-row" style="justify-content:center;">
          <button type="button" class="glass-btn" data-cook-action="share">${ICONS.share} <span>Share PNG</span></button>
          <button type="button" class="glass-btn" data-cook-action="restart">Cook Again</button>
        </div>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="glass-btn cook-nav-btn" data-cook-nav="prev">Last Step</button>
      <button type="button" class="glass-btn glass-btn-accent cook-nav-btn" data-cook-nav="exit">Done — Back to Cookbook</button>
    `;

    if (state.settings.timerSound) playKitchenChime();
  }
}

/* ---------------------------------------------------------
   12. EVENT LISTENERS
   --------------------------------------------------------- */
function syncSearchInputs(value) {
  state.searchQuery = value;
  const desktopInput = document.getElementById("search-input");
  const mobileInput = document.getElementById("mobile-search-input");
  if (desktopInput && desktopInput.value !== value) desktopInput.value = value;
  if (mobileInput && mobileInput.value !== value) mobileInput.value = value;
  renderRecipeGrid();
}

function setupEventListeners() {
  // Tap/Click anywhere on 3D Intro Screen to skip immediately
  document.getElementById("intro-splash").addEventListener("click", dismissIntroSplash);

  document.getElementById("brand-replay-btn").addEventListener("click", playOneSecondIntro);

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (state.settings.theme === "system") applyTheme();
  });

  // Synchronized Desktop + Mobile Search Inputs
  document.getElementById("search-input").addEventListener("input", (e) => {
    syncSearchInputs(e.target.value);
  });
  document.getElementById("mobile-search-input").addEventListener("input", (e) => {
    syncSearchInputs(e.target.value);
  });
  document.getElementById("close-mobile-search-btn").addEventListener("click", () => {
    document.getElementById("mobile-search-popover").classList.add("hidden");
    document.getElementById("cozy-radio").classList.remove("hidden-by-search");
    syncSearchInputs("");
  });

  // Category Pills
  document.getElementById("category-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    renderCategories();
    renderRecipeGrid();
  });

  // Single View Dropdown
  document.getElementById("view-dropdown-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const menu = document.getElementById("view-dropdown-menu");
    const isHidden = menu.classList.contains("hidden");
    menu.classList.toggle("hidden", !isHidden);
    e.currentTarget.setAttribute("aria-expanded", String(isHidden));
  });

  document.getElementById("view-dropdown-menu").addEventListener("click", (e) => {
    const item = e.target.closest("[data-view]");
    if (!item) return;
    state.viewMode = item.dataset.view;
    localStorage.setItem(VIEW_MODE_KEY, state.viewMode);
    updateViewModeUI();
    closeViewDropdown();
  });

  // Close popovers & smart dropdowns on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#view-dropdown")) closeViewDropdown();
    if (!e.target.closest(".autocomplete-wrap")) {
      document.getElementById("dish-suggestions").classList.add("hidden");
    }
    if (!e.target.closest(".ing-name-wrap")) {
      closeAllIngredientDropdowns();
    }
  });

  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.activeCategory = "All";
    syncSearchInputs("");
    renderCategories();
    renderRecipeGrid();
  });

  // Recipe Grid Interactions
  document.getElementById("recipe-grid").addEventListener("click", (e) => {
    const cardScaleBtn = e.target.closest("[data-card-scale]");
    if (cardScaleBtn) {
      e.stopPropagation();
      adjustRecipeServings(cardScaleBtn.dataset.targetId, Number(cardScaleBtn.dataset.cardScale));
      return;
    }

    const favBtn = e.target.closest("[data-fav-id]");
    if (favBtn) {
      e.stopPropagation();
      const rec = state.recipes.find((r) => r.id === favBtn.dataset.favId);
      if (rec) {
        rec.favorite = !rec.favorite;
        saveRecipes();
        renderRecipeGrid();
        showToast(rec.favorite ? `Saved "${rec.title}" to Favorites` : "Removed from Favorites");
      }
      return;
    }

    const card = e.target.closest("[data-recipe-id]");
    if (card) openRecipeModal(card.dataset.recipeId);
  });

  // Recipe Detail Modal Interactions
  document.getElementById("close-modal-btn").addEventListener("click", closeRecipeModal);
  document.getElementById("recipe-modal").addEventListener("click", (e) => {
    if (e.target.id === "recipe-modal") {
      closeRecipeModal();
      return;
    }

    const scaleBtn = e.target.closest("[data-scale]");
    if (scaleBtn && state.openRecipeId) {
      const action = scaleBtn.dataset.scale === "reset" ? "reset" : Number(scaleBtn.dataset.scale);
      adjustRecipeServings(state.openRecipeId, action);
      return;
    }

    if (e.target.matches("[data-ing-idx]")) {
      const idx = Number(e.target.dataset.ingIdx);
      if (e.target.checked) state.checkedIngredients.add(idx);
      else state.checkedIngredients.delete(idx);
      e.target.closest(".ingredient-item").classList.toggle("checked", e.target.checked);
      return;
    }

    if (e.target.closest("#share-open-recipe-btn") && state.openRecipeId) {
      const rec = state.recipes.find((r) => r.id === state.openRecipeId);
      if (rec) shareRecipeAsPng(rec);
      return;
    }

    if (e.target.closest("#edit-open-recipe-btn") && state.openRecipeId) {
      const rec = state.recipes.find((r) => r.id === state.openRecipeId);
      if (rec) openEditorModal(rec);
      return;
    }

    const delBtn = e.target.closest("#delete-open-recipe-btn");
    if (delBtn && state.openRecipeId) {
      if (delBtn.dataset.confirm === "true") {
        clearTimeout(state.deleteConfirmTimer);
        deleteRecipeById(state.openRecipeId);
      } else {
        delBtn.dataset.confirm = "true";
        delBtn.innerHTML = `${ICONS.trash} <span>Tap again to Delete</span>`;
        clearTimeout(state.deleteConfirmTimer);
        state.deleteConfirmTimer = setTimeout(() => {
          delBtn.dataset.confirm = "false";
          delBtn.innerHTML = `${ICONS.trash} <span>Delete</span>`;
        }, 4000);
      }
      return;
    }

    if (e.target.closest("#start-cook-mode-btn") && state.openRecipeId) {
      const rec = state.recipes.find((r) => r.id === state.openRecipeId);
      if (rec) openCookMode(rec);
    }
  });

  // Desktop Menu Bar Buttons
  document.getElementById("settings-btn").addEventListener("click", openSettingsModal);
  document.getElementById("add-recipe-btn").addEventListener("click", () => openEditorModal(null));

  // Mobile Floating Liquid Glass Dock: Dishes | Favorites | [Search] | New | Settings
  document.querySelector(".mobile-glass-dock").addEventListener("click", (e) => {
    const item = e.target.closest("[data-dock]");
    if (!item) return;
    const action = item.dataset.dock;

    if (action === "all") {
      state.activeCategory = "All";
      renderCategories();
      renderRecipeGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "favorites") {
      state.activeCategory = state.activeCategory === "Favorites" ? "All" : "Favorites";
      renderCategories();
      renderRecipeGrid();
    } else if (action === "search") {
      const pop = document.getElementById("mobile-search-popover");
      const radio = document.getElementById("cozy-radio");
      const opening = pop.classList.contains("hidden");
      pop.classList.toggle("hidden", !opening);
      radio.classList.toggle("hidden-by-search", opening);
      if (opening) {
        document.getElementById("mobile-search-input").focus();
      }
    } else if (action === "add") {
      openEditorModal(null);
    } else if (action === "settings") {
      openSettingsModal();
    }
  });

  // Recipe Editor Modal + World Cookbook Autofill + Smart Ingredient Search
  document.getElementById("close-editor-btn").addEventListener("click", closeEditorModal);
  document.getElementById("cancel-editor-btn").addEventListener("click", closeEditorModal);
  document.getElementById("editor-modal").addEventListener("click", (e) => {
    if (e.target.id === "editor-modal") closeEditorModal();
  });

  document.getElementById("recipe-title-input").addEventListener("input", (e) => {
    const q = e.target.value.trim();
    clearTimeout(state.dishSearchTimer);
    if (q.length < 2) {
      document.getElementById("dish-suggestions").classList.add("hidden");
      return;
    }
    state.dishSearchTimer = setTimeout(() => searchWorldDishes(q), 280);
  });

  document.getElementById("dish-suggestions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-world-meal-idx]");
    if (!btn) return;
    const meal = state.lastWorldMeals[Number(btn.dataset.worldMealIdx)];
    if (meal) applyWorldMealToEditor(meal);
  });

  document.getElementById("recipe-servings-input").addEventListener("input", () => {
    autoCalculateNutrition(false);
  });

  document.getElementById("auto-calc-nutrition-btn").addEventListener("click", () => {
    autoCalculateNutrition(true);
  });

  // Smart Ingredient Search Dropdown & Live Nutrition Recalc
  const ingBuilder = document.getElementById("ingredients-builder");

  ingBuilder.addEventListener("focusin", (e) => {
    if (e.target.classList.contains("ing-name-input")) {
      closeAllIngredientDropdowns();
      const dd = e.target.closest(".ing-name-wrap").querySelector(".ing-smart-dropdown");
      renderIngredientSuggestions(e.target, dd);
    }
  });

  ingBuilder.addEventListener("input", (e) => {
    if (e.target.classList.contains("ing-name-input")) {
      const dd = e.target.closest(".ing-name-wrap").querySelector(".ing-smart-dropdown");
      renderIngredientSuggestions(e.target, dd);
    }
    autoCalculateNutrition(false);
  });

  ingBuilder.addEventListener("change", () => autoCalculateNutrition(false));

  ingBuilder.addEventListener("click", (e) => {
    const pickBtn = e.target.closest("[data-pick-ing]");
    if (pickBtn) {
      const wrap = pickBtn.closest(".ing-name-wrap");
      wrap.querySelector(".ing-name-input").value = pickBtn.dataset.pickIng;
      wrap.querySelector(".ing-smart-dropdown").classList.add("hidden");
      autoCalculateNutrition(false);
      return;
    }

    const rm = e.target.closest("[data-remove-row]");
    if (rm) {
      if (ingBuilder.children.length <= 1) {
        showToast("Keep at least 1 ingredient row.");
        return;
      }
      rm.closest(".ingredient-row-editor").remove();
      autoCalculateNutrition(false);
    }
  });

  document.getElementById("add-ingredient-row-btn").addEventListener("click", () => {
    const row = createIngredientRowEl({ unit: "g" });
    ingBuilder.appendChild(row);
    row.querySelector(".ing-name-input").focus();
  });

  document.getElementById("add-step-row-btn").addEventListener("click", () => {
    const container = document.getElementById("steps-builder");
    const row = createStepRowEl({}, container.children.length);
    container.appendChild(row);
    row.querySelector(".step-text-input").focus();
  });

  document.getElementById("steps-builder").addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove-row]");
    if (!rm) return;
    const container = document.getElementById("steps-builder");
    if (container.children.length <= 1) {
      showToast("Keep at least 1 cooking step.");
      return;
    }
    rm.closest(".step-row-editor").remove();
    renumberStepRows();
  });

  document.getElementById("photo-file-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb, width, height } = await compressImageFile(file);
      state.editorPhotoData = dataUrl;
      document.getElementById("photo-url-input").value = "";
      setEditorPhotoPreview(dataUrl, `Compressed to ${kb} KB (${width}×${height}px) for fast local storage.`);
    } catch (_) {
      showToast("Could not process that image file.");
    }
  });

  document.getElementById("photo-url-input").addEventListener("input", (e) => {
    const url = e.target.value.trim();
    state.editorPhotoData = "";
    setEditorPhotoPreview(url, url ? "Previewing web image URL." : "Uploaded photos are automatically resized & compressed.");
  });

  document.getElementById("clear-photo-btn").addEventListener("click", () => {
    state.editorPhotoData = "";
    document.getElementById("photo-file-input").value = "";
    document.getElementById("photo-url-input").value = "";
    setEditorPhotoPreview("", "Photo removed — default FireRecipe artwork will be used.");
  });

  document.getElementById("recipe-form").addEventListener("submit", handleRecipeFormSubmit);

  // Settings Modal (Appearance, Cards, Assistant & Export/Backup)
  document.getElementById("close-settings-btn").addEventListener("click", closeSettingsModal);
  document.getElementById("settings-modal").addEventListener("click", (e) => {
    if (e.target.id === "settings-modal") closeSettingsModal();
  });

  document.getElementById("theme-segmented").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-choice]");
    if (!btn) return;
    state.settings.theme = btn.dataset.themeChoice;
    saveSettings();
    applyTheme();
  });

  document.getElementById("toggle-ambient-fire").addEventListener("change", (e) => {
    state.settings.ambientFire = e.target.checked;
    saveSettings();
    applyAmbientFireSetting();
  });

  document.getElementById("toggle-card-nutrition").addEventListener("change", (e) => {
    state.settings.showCardNutrition = e.target.checked;
    saveSettings();
    renderRecipeGrid();
  });

  document.getElementById("toggle-card-ingredients").addEventListener("change", (e) => {
    state.settings.showCardIngredients = e.target.checked;
    saveSettings();
    renderRecipeGrid();
  });

  document.getElementById("toggle-wake-lock").addEventListener("change", (e) => {
    state.settings.keepScreenAwake = e.target.checked;
    saveSettings();
    syncWakeLock();
    showToast(e.target.checked ? "Screen will stay awake while cooking" : "Screen wake lock off");
  });

  document.getElementById("toggle-voice-auto").addEventListener("change", (e) => {
    state.settings.autoReadVoice = e.target.checked;
    saveSettings();
  });

  document.getElementById("toggle-timer-sound").addEventListener("change", (e) => {
    state.settings.timerSound = e.target.checked;
    saveSettings();
  });

  document.getElementById("test-chime-btn").addEventListener("click", () => {
    playKitchenChime();
    showToast("Kitchen timer chime preview");
  });

  document.getElementById("export-search-input").addEventListener("input", (e) => {
    state.exportSearch = e.target.value;
    renderExportDishList();
  });

  document.getElementById("export-select-all-btn").addEventListener("click", () => {
    state.recipes.forEach((r) => state.exportSelectedIds.add(r.id));
    renderExportDishList();
  });

  document.getElementById("export-select-none-btn").addEventListener("click", () => {
    state.exportSelectedIds.clear();
    renderExportDishList();
  });

  document.getElementById("export-dish-list").addEventListener("change", (e) => {
    const id = e.target.dataset.exportId;
    if (!id) return;
    if (e.target.checked) state.exportSelectedIds.add(id);
    else state.exportSelectedIds.delete(id);
    renderExportDishList();
  });

  document.getElementById("export-pdf-btn").addEventListener("click", exportCookbookPdf);
  document.getElementById("export-json-btn").addEventListener("click", exportBackupJson);
  document.getElementById("import-json-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleImportJsonFile(file);
  });
  document.getElementById("restore-starters-btn").addEventListener("click", restoreStarterRecipes);

  // Milestone 3: Guiding Cook Mode Assistant Listeners
  document.getElementById("cook-close-btn").addEventListener("click", closeCookMode);
  document.getElementById("cook-voice-btn").addEventListener("click", speakCurrentCookStep);
  document.getElementById("cook-dark-toggle-btn").addEventListener("click", (e) => {
    cookState.darkMode = !cookState.darkMode;
    document.getElementById("cook-mode-overlay").classList.toggle("cook-dark", cookState.darkMode);
    e.currentTarget.classList.toggle("is-active", cookState.darkMode);
  });

  document.getElementById("cook-mode-body").addEventListener("click", (e) => {
    const scaleBtn = e.target.closest("[data-cook-scale]");
    if (scaleBtn && cookState.recipe) {
      adjustRecipeServings(cookState.recipe.id, Number(scaleBtn.dataset.cookScale));
      renderCookMode();
      return;
    }

    const prepItem = e.target.closest("[data-prep-idx]");
    if (prepItem) {
      const i = Number(prepItem.dataset.prepIdx);
      const isChecked = !cookState.prepChecked.has(i);
      if (isChecked) cookState.prepChecked.add(i);
      else cookState.prepChecked.delete(i);
      renderCookMode();
      return;
    }

    const jumpBtn = e.target.closest("[data-cook-jump]");
    if (jumpBtn) {
      stopSpeech();
      cookState.stepIndex = Number(jumpBtn.dataset.cookJump);
      renderCookMode();
      return;
    }

    const timerBtn = e.target.closest("[data-start-timer]");
    if (timerBtn) {
      addCookTimer(timerBtn.dataset.timerLabel || "Timer", Number(timerBtn.dataset.startTimer));
      return;
    }

    const actionBtn = e.target.closest("[data-cook-action]");
    if (actionBtn && cookState.recipe) {
      if (actionBtn.dataset.cookAction === "share") shareRecipeAsPng(cookState.recipe);
      else if (actionBtn.dataset.cookAction === "restart") {
        cookState.stepIndex = -1;
        cookState.prepChecked.clear();
        renderCookMode();
      }
    }
  });

  document.getElementById("cook-mode-footer").addEventListener("click", (e) => {
    const nav = e.target.closest("[data-cook-nav]");
    if (!nav || !cookState.recipe) return;
    stopSpeech();
    const action = nav.dataset.cookNav;
    if (action === "exit") {
      closeCookMode();
    } else if (action === "next") {
      cookState.stepIndex = Math.min(cookState.recipe.steps.length, cookState.stepIndex + 1);
      renderCookMode();
    } else if (action === "prev") {
      cookState.stepIndex = Math.max(-1, cookState.stepIndex - 1);
      renderCookMode();
    }
  });

  document.getElementById("cook-timers-bar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-timer-action]");
    if (!btn) return;
    const pill = btn.closest("[data-timer-id]");
    const id = pill?.dataset.timerId;
    const t = cookState.timers.find((x) => x.id === id);
    if (!t) return;
    const act = btn.dataset.timerAction;
    if (act === "toggle") {
      t.running = !t.running;
      if (t.running) ensureCookTimerLoop();
    } else if (act === "plus") {
      t.remainingSec += 60;
      t.done = false;
      t.running = true;
      ensureCookTimerLoop();
    } else if (act === "remove") {
      cookState.timers = cookState.timers.filter((x) => x.id !== id);
    }
    renderCookTimersBar();
  });

  document.addEventListener("visibilitychange", syncWakeLock);

  document.addEventListener("keydown", (e) => {
    const cookOpen = !document.getElementById("cook-mode-overlay").classList.contains("hidden");
    if (cookOpen && cookState.recipe) {
      if (e.key === "ArrowRight") {
        stopSpeech();
        cookState.stepIndex = Math.min(cookState.recipe.steps.length, cookState.stepIndex + 1);
        renderCookMode();
        return;
      }
      if (e.key === "ArrowLeft") {
        stopSpeech();
        cookState.stepIndex = Math.max(-1, cookState.stepIndex - 1);
        renderCookMode();
        return;
      }
      if (e.key === "Escape") {
        closeCookMode();
        return;
      }
    }
    if (introActive && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
      dismissIntroSplash();
      return;
    }
    if (e.key === "Escape") {
      closeViewDropdown();
      document.getElementById("dish-suggestions").classList.add("hidden");
      document.getElementById("mobile-search-popover").classList.add("hidden");
      document.getElementById("cozy-radio").classList.remove("hidden-by-search");
      closeAllIngredientDropdowns();
      if (!document.getElementById("editor-modal").classList.contains("hidden")) closeEditorModal();
      else if (!document.getElementById("settings-modal").classList.contains("hidden")) closeSettingsModal();
      else if (state.openRecipeId) closeRecipeModal();
    }
  });
}

/* ---------------------------------------------------------
   13. INITIALIZE APP
   --------------------------------------------------------- */
syncSettingsControlsUI();
renderCategories();
renderRecipeGrid();
setupEventListeners();
initCozyRadio();
playOneSecondIntro();
syncWakeLock();
loadGlobalIngredientsCatalog();
