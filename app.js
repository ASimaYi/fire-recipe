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
const LIBRARIES_KEY = "fireRecipe_libraries_v1";
const WALKTHROUGH_KEY = "fireRecipe_walkthrough_done_v1";
const DEFAULT_LIBRARIES = ["themealdb", "unitools", "recipedb", "bbcgoodfood", "dummyjson", "sampleapis", "thecocktaildb", "fireclassics"];
const DEFAULT_COVER = "assets/default-dish.svg?v=40";

function loadActiveLibraries() {
  try {
    const raw = localStorage.getItem(LIBRARIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed);
    }
  } catch (_) {}
  return new Set(DEFAULT_LIBRARIES);
}

function saveActiveLibraries() {
  try {
    localStorage.setItem(LIBRARIES_KEY, JSON.stringify(Array.from(state.activeLibraries)));
  } catch (_) {}
}

/* ---------------------------------------------------------
   0. CLEAN APPLE-STYLE SVG ICONS (Zero Emojis on Buttons!)
   --------------------------------------------------------- */
const ICONS = {
  heartOutline: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
  heartFilled: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>`,
  timer: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="2" x2="14" y2="2"></line><line x1="12" y1="14" x2="15" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>`,
  bolt: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
  globe: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
  bookmark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,
  flag: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>`,
  pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></svg>`,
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
  { id: "Breakfast", label: "Breakfast", icon: "" },
  { id: "Lunch", label: "Lunch", icon: "" },
  { id: "Dinner", label: "Dinner", icon: "" },
  { id: "Dessert", label: "Dessert", icon: "" },
  { id: "Drinks", label: "Drinks", icon: "" },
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
  lang: "en",
  showCardNutrition: true,
  showCardIngredients: true,
  keepScreenAwake: true,
  autoReadVoice: false,
  timerSound: true,
  cookDarkMode: null
};

const RADIO_STATIONS = [
  {
    url: "https://streams.fluxfm.de/Chillhop/mp3-128/",
    fallbackUrl: "https://stream-mixtape-geo.ntslive.net/mixtape?client=direct",
    name: "Chillhop Live",
    sub: "Ad-Free Live • CH 1",
    freq: "88.5",
    needle: 10
  },
  {
    url: "https://streams.fluxfm.de/lounge/mp3-128/",
    fallbackUrl: "https://stream.radioparadise.com/mellow-192",
    name: "Flux Lounge",
    sub: "Ad-Free Live • CH 2",
    freq: "93.2",
    needle: 29
  },
  {
    url: "https://streams.fluxfm.de/chillout/mp3-128/",
    fallbackUrl: "https://stream-mixtape-geo.ntslive.net/mixtape2?client=direct",
    name: "Chillout Focus",
    sub: "Ad-Free Live • CH 3",
    freq: "97.8",
    needle: 49
  },
  {
    url: "https://streams.fluxfm.de/jazz/mp3-128/",
    fallbackUrl: "https://stream.radioparadise.com/mp3-192",
    name: "FluxFM Jazz",
    sub: "Ad-Free Live • CH 4",
    freq: "102.4",
    needle: 69
  },
  {
    url: "https://stream-mixtape-geo.ntslive.net/mixtape4?client=direct",
    fallbackUrl: "https://stream.radioparadise.com/mellow-192",
    name: "NTS Poolside",
    sub: "Ad-Free Live • CH 5",
    freq: "106.9",
    needle: 88
  }
];

// Built-in Asian & World Classics Library (instant & offline-ready!)
const FIRE_CLASSICS = [
  {
    source: "fireclassics",
    strMeal: "Vietnamese Beef Pho (Pho Bo)",
    strArea: "Vietnamese",
    strCategory: "Comfort",
    strMealThumb: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 25,
    cookMinutes: 180,
    servings: 4,
    ingredients: [
      { amount: 600, unit: "g", name: "Beef Steak (thinly sliced)" },
      { amount: 400, unit: "g", name: "Rice Noodles" },
      { amount: 1800, unit: "ml", name: "Chicken Broth / Stock" },
      { amount: 150, unit: "g", name: "Yellow / Red Onion" },
      { amount: 60, unit: "g", name: "Fresh Ginger" },
      { amount: 45, unit: "ml", name: "Fish Sauce" },
      { amount: 30, unit: "g", name: "Fresh Cilantro" },
      { amount: 30, unit: "g", name: "Fresh Basil" }
    ],
    steps: [
      { text: "Char halved onion and sliced ginger over a hot dry skillet for 5 minutes until fragrant and lightly blackened.", timerMinutes: 5 },
      { text: "Simmer broth with charred onion, ginger, star anise, and cinnamon gently for 2 hrs to build deep aromatic warmth.", timerMinutes: 120 },
      { text: "Season the broth with fish sauce and a pinch of sugar, then strain out the solids.", timerMinutes: 0 },
      { text: "Soak rice noodles in hot water until tender, about 6 minutes, then drain and divide between bowls.", timerMinutes: 6 },
      { text: "Top noodles with thinly sliced raw beef, ladle boiling-hot broth over top to cook the beef instantly, and garnish with basil and cilantro.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Vietnamese Bun Cha Hanoi",
    strArea: "Vietnamese",
    strCategory: "Dinner",
    strMealThumb: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 20,
    cookMinutes: 20,
    servings: 4,
    ingredients: [
      { amount: 500, unit: "g", name: "Pork Belly" },
      { amount: 320, unit: "g", name: "Rice Noodles" },
      { amount: 45, unit: "ml", name: "Fish Sauce" },
      { amount: 30, unit: "g", name: "Dark Brown Sugar" },
      { amount: 20, unit: "g", name: "Fresh Garlic" },
      { amount: 30, unit: "ml", name: "Lime Juice" },
      { amount: 40, unit: "g", name: "Fresh Cilantro" }
    ],
    steps: [
      { text: "Slice pork belly thinly and marinate with fish sauce, brown sugar, and minced garlic for 30 minutes.", timerMinutes: 30 },
      { text: "Whisk warm water, fish sauce, lime juice, sugar, and sliced chili to make the dipping broth (nuoc cham).", timerMinutes: 0 },
      { text: "Grill or pan-sear the pork over high heat for 4 minutes per side until caramelized and smoky.", timerMinutes: 8 },
      { text: "Serve warm pork in dipping broth alongside soft rice noodles and plenty of fresh herbs.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Korean Dolsot Bibimbap",
    strArea: "Korean",
    strCategory: "Dinner",
    strMealThumb: "https://images.unsplash.com/photo-1553163147-622ab57be1c7?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 20,
    cookMinutes: 20,
    servings: 2,
    ingredients: [
      { amount: 300, unit: "g", name: "Jasmine Rice (cooked)" },
      { amount: 220, unit: "g", name: "Ground Beef" },
      { amount: 120, unit: "g", name: "Fresh Baby Spinach" },
      { amount: 100, unit: "g", name: "Carrot" },
      { amount: 100, unit: "g", name: "Mushrooms" },
      { amount: 100, unit: "g", name: "Whole Egg" },
      { amount: 25, unit: "ml", name: "Sesame Oil" },
      { amount: 20, unit: "ml", name: "Soy Sauce" }
    ],
    steps: [
      { text: "Blanch spinach for 1 minute, squeeze dry, and toss with a pinch of salt and 5 ml sesame oil.", timerMinutes: 1 },
      { text: "Sauté julienned carrots and sliced mushrooms separately until tender-crisp, about 3 minutes each.", timerMinutes: 3 },
      { text: "Brown beef with soy sauce, garlic, and remaining sesame oil for 5 minutes until savory.", timerMinutes: 5 },
      { text: "Fry eggs sunny-side up until whites are set and edges turn lacy.", timerMinutes: 3 },
      { text: "Arrange warm rice in bowls, fan the toppings around the center, crown with egg, and serve with gochujang sauce.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Korean Kimchi Jjigae Stew",
    strArea: "Korean",
    strCategory: "Comfort",
    strMealThumb: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 10,
    cookMinutes: 25,
    servings: 3,
    ingredients: [
      { amount: 250, unit: "g", name: "Pork Belly" },
      { amount: 250, unit: "g", name: "Firm Tofu" },
      { amount: 700, unit: "ml", name: "Chicken Broth / Stock" },
      { amount: 15, unit: "ml", name: "Sesame Oil" },
      { amount: 60, unit: "g", name: "Green Onion / Scallion" },
      { amount: 15, unit: "g", name: "Fresh Garlic" }
    ],
    steps: [
      { text: "Sauté sliced pork belly in sesame oil over medium heat for 4 minutes until edges begin to render.", timerMinutes: 4 },
      { text: "Add chopped aged kimchi and minced garlic, stir-frying for 3 minutes until deeply fragrant.", timerMinutes: 3 },
      { text: "Pour in broth, bring to a lively boil, then lower heat and simmer covered for 18 minutes.", timerMinutes: 18 },
      { text: "Nestle sliced firm tofu into the stew and simmer gently for 5 minutes more.", timerMinutes: 5 },
      { text: "Finish with chopped green onions and serve bubbling hot with steamed rice.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Sichuan Mapo Tofu",
    strArea: "Chinese",
    strCategory: "Dinner",
    strMealThumb: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 10,
    cookMinutes: 18,
    servings: 3,
    ingredients: [
      { amount: 450, unit: "g", name: "Firm Tofu" },
      { amount: 180, unit: "g", name: "Ground Beef" },
      { amount: 20, unit: "g", name: "Fresh Garlic" },
      { amount: 15, unit: "g", name: "Fresh Ginger" },
      { amount: 30, unit: "ml", name: "Soy Sauce" },
      { amount: 300, unit: "ml", name: "Chicken Broth / Stock" },
      { amount: 20, unit: "ml", name: "Vegetable / Canola Oil" },
      { amount: 30, unit: "g", name: "Green Onion / Scallion" }
    ],
    steps: [
      { text: "Cut tofu into neat 2 cm cubes and gently blanch in lightly salted hot water for 2 minutes to prevent crumbling.", timerMinutes: 2 },
      { text: "Stir-fry minced beef in oil over medium-high heat for 4 minutes until crisp and browned.", timerMinutes: 4 },
      { text: "Add garlic, ginger, and chili bean paste; fry on medium-low for 2 minutes until the oil turns ruby red.", timerMinutes: 2 },
      { text: "Pour in broth and soy sauce, slide in the tofu, and simmer gently for 6 minutes so it absorbs the flavor.", timerMinutes: 6 },
      { text: "Swirl in a little cornstarch slurry to gloss the sauce, scatter green onions on top, and serve hot.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Thai Pad Kra Pao (Holy Basil Chicken)",
    strArea: "Thai",
    strCategory: "Dinner",
    strMealThumb: "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 8,
    cookMinutes: 10,
    servings: 2,
    ingredients: [
      { amount: 320, unit: "g", name: "Chicken Breast" },
      { amount: 20, unit: "g", name: "Fresh Garlic" },
      { amount: 30, unit: "ml", name: "Oyster Sauce" },
      { amount: 15, unit: "ml", name: "Soy Sauce" },
      { amount: 10, unit: "ml", name: "Fish Sauce" },
      { amount: 35, unit: "g", name: "Fresh Basil" },
      { amount: 100, unit: "g", name: "Whole Egg" },
      { amount: 20, unit: "ml", name: "Vegetable / Canola Oil" }
    ],
    steps: [
      { text: "Whisk oyster sauce, soy sauce, fish sauce, and a pinch of sugar in a small bowl before heating the wok.", timerMinutes: 0 },
      { text: "Fry eggs in hot oil until the edges turn golden and crispy, then set aside on a warm plate.", timerMinutes: 3 },
      { text: "Stir-fry smashed garlic and chili in the hot wok for 30 seconds until aromatic.", timerMinutes: 1 },
      { text: "Add minced chicken and cook over high heat for 4 minutes, breaking it up until no pink remains.", timerMinutes: 4 },
      { text: "Pour in the sauce, toss in fresh basil leaves, turn off the heat, and fold for 30 seconds until wilted.", timerMinutes: 1 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Thai Tom Yum Goong Soup",
    strArea: "Thai",
    strCategory: "Seafood",
    strMealThumb: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&w=800&q=80",
    prepMinutes: 12,
    cookMinutes: 15,
    servings: 3,
    ingredients: [
      { amount: 300, unit: "g", name: "Shrimp / Prawns" },
      { amount: 900, unit: "ml", name: "Chicken Broth / Stock" },
      { amount: 150, unit: "g", name: "Mushrooms" },
      { amount: 40, unit: "ml", name: "Fish Sauce" },
      { amount: 45, unit: "ml", name: "Lime Juice" },
      { amount: 25, unit: "g", name: "Fresh Cilantro" }
    ],
    steps: [
      { text: "Bring broth to a boil with bruised lemongrass, galangal, and kaffir lime leaves; simmer for 8 minutes.", timerMinutes: 8 },
      { text: "Add halved mushrooms and cook for 3 minutes until tender.", timerMinutes: 3 },
      { text: "Slide in peeled prawns and simmer gently for 2 minutes until pink and curled.", timerMinutes: 2 },
      { text: "Turn off the heat before stirring in fish sauce, chili paste, and fresh lime juice so the citrus stays bright.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Japanese Teriyaki Salmon Don",
    strArea: "Japanese",
    strCategory: "Seafood",
    strMealThumb: "https://www.themealdb.com/images/media/meals/xxyupu1468262513.jpg",
    prepMinutes: 10,
    cookMinutes: 14,
    servings: 2,
    ingredients: [
      { amount: 340, unit: "g", name: "Salmon Fillet" },
      { amount: 320, unit: "g", name: "Jasmine Rice (cooked)" },
      { amount: 45, unit: "ml", name: "Soy Sauce" },
      { amount: 25, unit: "g", name: "Honey" },
      { amount: 12, unit: "g", name: "Fresh Ginger" },
      { amount: 30, unit: "g", name: "Green Onion / Scallion" }
    ],
    steps: [
      { text: "Whisk soy sauce, honey, grated ginger, and 15 ml water in a small bowl for the teriyaki glaze.", timerMinutes: 0 },
      { text: "Sear salmon fillets skin-side down in lightly oiled skillet for 4 minutes until crisp, then flip.", timerMinutes: 4 },
      { text: "Pour teriyaki glaze into the pan and baste the salmon for 2 minutes until glossy and caramelized.", timerMinutes: 2 },
      { text: "Serve glazed salmon over warm rice with sliced scallions.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Italian Spaghetti Carbonara",
    strArea: "Italian",
    strCategory: "Dinner",
    strMealThumb: "https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg",
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 3,
    ingredients: [
      { amount: 320, unit: "g", name: "Spaghetti / Pasta (dry)" },
      { amount: 140, unit: "g", name: "Bacon" },
      { amount: 150, unit: "g", name: "Whole Egg" },
      { amount: 80, unit: "g", name: "Parmesan Cheese" },
      { amount: 4, unit: "g", name: "Black Pepper" }
    ],
    steps: [
      { text: "Boil spaghetti in salted water for 9 minutes until al dente, reserving 120 ml pasta cooking water.", timerMinutes: 9 },
      { text: "Crisp diced bacon slowly over medium heat for 5 minutes until golden.", timerMinutes: 5 },
      { text: "Whisk eggs, grated Parmesan, and generous black pepper in a bowl until creamy.", timerMinutes: 0 },
      { text: "Toss hot drained pasta with bacon off the heat, then stir in egg-cheese mixture with splashes of warm pasta water until silky.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Mexican Citrus Pork Tacos",
    strArea: "Mexican",
    strCategory: "Dinner",
    strMealThumb: "https://www.themealdb.com/images/media/meals/ypxvwv1505333929.jpg",
    prepMinutes: 15,
    cookMinutes: 15,
    servings: 4,
    ingredients: [
      { amount: 500, unit: "g", name: "Pork Tenderloin" },
      { amount: 120, unit: "g", name: "Yellow / Red Onion" },
      { amount: 30, unit: "ml", name: "Lime Juice" },
      { amount: 15, unit: "g", name: "Fresh Garlic" },
      { amount: 30, unit: "g", name: "Fresh Cilantro" },
      { amount: 150, unit: "g", name: "Avocado" }
    ],
    steps: [
      { text: "Slice pork thinly and toss with minced garlic, lime juice, paprika, and salt.", timerMinutes: 0 },
      { text: "Sear pork in a screaming-hot skillet for 6 minutes until charred at the edges.", timerMinutes: 6 },
      { text: "Warm tortillas in a dry pan for 1 minute until pliable.", timerMinutes: 1 },
      { text: "Fill tortillas with seared pork, diced onion, fresh cilantro, and sliced avocado.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Indian Butter Chicken Masala",
    strArea: "Indian",
    strCategory: "Comfort",
    strMealThumb: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg/500px-Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg",
    prepMinutes: 15,
    cookMinutes: 25,
    servings: 4,
    ingredients: [
      { amount: 550, unit: "g", name: "Chicken Thigh" },
      { amount: 40, unit: "g", name: "Unsalted Butter" },
      { amount: 180, unit: "g", name: "Tomato Paste / Sauce" },
      { amount: 140, unit: "ml", name: "Heavy Whipping Cream" },
      { amount: 18, unit: "g", name: "Fresh Garlic" },
      { amount: 15, unit: "g", name: "Fresh Ginger" }
    ],
    steps: [
      { text: "Marinate diced chicken thigh in yogurt, garlic, ginger, and paprika for 15 minutes.", timerMinutes: 15 },
      { text: "Sear chicken in half the butter for 6 minutes until lightly browned.", timerMinutes: 6 },
      { text: "Simmer tomato sauce with remaining butter and spices for 10 minutes until rich and thick.", timerMinutes: 10 },
      { text: "Stir in heavy cream and chicken, simmering gently for 4 minutes until velvety.", timerMinutes: 4 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "French Provençal Ratatouille",
    strArea: "French",
    strCategory: "Vegetarian",
    strMealThumb: "https://www.themealdb.com/images/media/meals/wrpwuu1511786491.jpg",
    prepMinutes: 20,
    cookMinutes: 35,
    servings: 4,
    ingredients: [
      { amount: 220, unit: "g", name: "Tomato" },
      { amount: 180, unit: "g", name: "Bell Pepper" },
      { amount: 140, unit: "g", name: "Yellow / Red Onion" },
      { amount: 16, unit: "g", name: "Fresh Garlic" },
      { amount: 40, unit: "ml", name: "Extra-Virgin Olive Oil" },
      { amount: 25, unit: "g", name: "Fresh Basil" }
    ],
    steps: [
      { text: "Sauté sliced onion, garlic, and bell peppers in olive oil over medium-low heat for 8 minutes.", timerMinutes: 8 },
      { text: "Add chopped tomatoes and herbs, simmering gently for 20 minutes until sweet and concentrated.", timerMinutes: 20 },
      { text: "Fold in torn fresh basil leaves and finish with a drizzle of olive oil.", timerMinutes: 0 }
    ]
  },
  {
    source: "fireclassics",
    strMeal: "Classic Dark Chocolate Mousse",
    strArea: "French",
    strCategory: "Dessert",
    strMealThumb: "https://www.themealdb.com/images/media/meals/uttuxy1511382180.jpg",
    prepMinutes: 15,
    cookMinutes: 5,
    servings: 4,
    ingredients: [
      { amount: 180, unit: "g", name: "Dark Chocolate Chunks" },
      { amount: 240, unit: "ml", name: "Heavy Whipping Cream" },
      { amount: 30, unit: "g", name: "Unsalted Butter" },
      { amount: 30, unit: "g", name: "Granulated White Sugar" },
      { amount: 5, unit: "ml", name: "Pure Vanilla Extract" }
    ],
    steps: [
      { text: "Melt dark chocolate and butter gently over low heat for 3 minutes until glossy, then cool slightly.", timerMinutes: 3 },
      { text: "Whip cold heavy cream with sugar and vanilla until soft peaks hold their shape.", timerMinutes: 3 },
      { text: "Gently fold whipped cream into cooled chocolate in three additions to keep it airy.", timerMinutes: 0 },
      { text: "Chill mousse in glasses for 45 minutes until set and velvety.", timerMinutes: 45 }
    ]
  }
];

/* ---------------------------------------------------------
   3. APP STATE
   --------------------------------------------------------- */
const state = {
  recipes: loadRecipes(),
  settings: loadSettings(),
  activeCategory: "All",
  searchQuery: "",
  viewMode: localStorage.getItem(VIEW_MODE_KEY) || "small",
  _lastAutoCat: null,
  customServings: {},
  openRecipeId: null,
  wakeLockSentinel: null,
  editorPhotoData: "",
  deleteConfirmTimer: null,
  dishSearchTimer: null,
  lastWorldMeals: [],
  activeLibraries: loadActiveLibraries(),
  exportSearch: "",
  exportSelectedIds: new Set(),
  exportSelectionInitialized: false
};

let activeIngredientInput = null;
let suppressNextPortalFocus = false;
let isTransitioningOverlay = false;
const overlayOpenerFocus = {};

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

function captureOverlayFocus(key, explicitEl = null) {
  const el = explicitEl || document.activeElement;
  if (el && el !== document.body && el.isConnected) {
    overlayOpenerFocus[key] = el;
  }
}

function restoreOverlayFocus(key, fallbackEl = null) {
  const el = overlayOpenerFocus[key];
  delete overlayOpenerFocus[key];
  if (el && el.isConnected && el.offsetParent !== null) {
    try {
      el.focus({ preventScroll: true });
      return;
    } catch (_) {}
  }
  if (fallbackEl && fallbackEl.isConnected && fallbackEl.offsetParent !== null) {
    try {
      fallbackEl.focus({ preventScroll: true });
    } catch (_) {}
  }
}

function focusInitialOverlayElement(container, preferredSelector = null) {
  requestAnimationFrame(() => {
    const preferred = preferredSelector ? container?.querySelector(preferredSelector) : null;
    const target = preferred && preferred.offsetParent !== null ? preferred : getFocusableElements(container)[0];
    if (target) {
      try {
        target.focus({ preventScroll: true });
      } catch (_) {}
    }
  });
}

function pushOverlayHistory(overlayId, replace = false) {
  try {
    if (replace && history.state?.fireOverlay) {
      history.replaceState({ fireOverlay: overlayId }, "");
    } else if (history.state?.fireOverlay !== overlayId) {
      history.pushState({ fireOverlay: overlayId }, "");
    }
  } catch (_) {}
}

function popOverlayHistory(overlayId, fromPopstate = false) {
  if (fromPopstate) return;
  try {
    if (history.state?.fireOverlay === overlayId) {
      history.back();
    }
  } catch (_) {}
}

function getTopOpenModalEl() {
  const walkEl = document.getElementById("walkthrough-overlay");
  if (walkEl && !walkEl.classList.contains("hidden")) return walkEl;
  const cookEl = document.getElementById("cook-mode-overlay");
  if (cookEl && !cookEl.classList.contains("hidden")) return cookEl;
  const pendingEl = document.getElementById("pending-approval-modal");
  if (pendingEl && !pendingEl.classList.contains("hidden")) return pendingEl;
  const reportEl = document.getElementById("report-modal");
  if (reportEl && !reportEl.classList.contains("hidden")) return reportEl;
  const adminEl = document.getElementById("admin-modal");
  if (adminEl && !adminEl.classList.contains("hidden")) return adminEl;
  const mergeEl = document.getElementById("sync-merge-modal");
  if (mergeEl && !mergeEl.classList.contains("hidden")) return mergeEl;
  const authEl = document.getElementById("auth-modal");
  if (authEl && !authEl.classList.contains("hidden")) return authEl;
  const editorEl = document.getElementById("editor-modal");
  if (editorEl && !editorEl.classList.contains("hidden")) return editorEl;
  const settingsEl = document.getElementById("settings-modal");
  if (settingsEl && !settingsEl.classList.contains("hidden")) return settingsEl;
  const recipeEl = document.getElementById("recipe-modal");
  if (recipeEl && !recipeEl.classList.contains("hidden")) return recipeEl;
  return null;
}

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
  if (typeof scheduleCloudProfileSync === "function") scheduleCloudProfileSync();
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

function isCookActiveOrTimerRunning() {
  const cookEl = document.getElementById("cook-mode-overlay");
  const cookOpen = Boolean(cookEl && !cookEl.classList.contains("hidden"));
  const anyTimerRunning = typeof cookState !== "undefined" &&
    cookState.sessions.some((s) => s.timers.some((t) => t.running));
  return cookOpen || anyTimerRunning;
}

async function syncWakeLock() {
  if (!("wakeLock" in navigator)) return;
  try {
    if (
      state.settings.keepScreenAwake &&
      document.visibilityState === "visible" &&
      isCookActiveOrTimerRunning()
    ) {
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

// Reused singleton AudioContext prevents audio leaks & crackling
let sharedAlarmCtx = null;
let alarmLoopTimer = null;

function getAlarmAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAlarmCtx) {
    sharedAlarmCtx = new AudioCtx();
  }
  if (sharedAlarmCtx.state === "suspended") {
    sharedAlarmCtx.resume().catch(() => {});
  }
  return sharedAlarmCtx;
}

function playKitchenChime({ test = false, toneOverride = "" } = {}) {
  try {
    const ctx = getAlarmAudioContext();
    if (!ctx) return;
    const base = ctx.currentTime;
    const tone = toneOverride || state.settings.chimeTone || "bell";
    const gainMult = test ? 0.58 : 0.78;
    const playNote = (freq, startOffset, dur, type = "triangle", vol = 1) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const st = base + startOffset;
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.exponentialRampToValueAtTime(gainMult * vol, st + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(st);
      osc.stop(st + dur + 0.02);
    };

    const reps = test ? [0] : [0, 0.75];
    reps.forEach((rep) => {
      if (tone === "ding") {
        playNote(1568, rep, 0.25, "sine", 0.9);
        playNote(2093, rep + 0.16, 0.32, "sine", 0.85);
      } else if (tone === "chime") {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playNote(f, rep + i * 0.11, 0.42, "triangle", 0.7));
      } else if (tone === "gong") {
        playNote(196, rep, 0.72, "sine", 0.95);
        playNote(293.66, rep + 0.02, 0.65, "triangle", 0.5);
        playNote(392, rep + 0.04, 0.55, "sine", 0.32);
      } else if (tone === "pulse") {
        [0, 0.16, 0.32].forEach((d) => playNote(1046.5, rep + d, 0.12, "square", 0.42));
      } else {
        // Classic loud multi-harmonic brass kitchen bell
        [880, 1174.66, 1760].forEach((f, i) => playNote(f, rep + i * 0.04, 0.36, i === 2 ? "sine" : "triangle", i === 2 ? 0.5 : 0.9));
        playNote(880, rep + 0.34, 0.32, "triangle", 0.85);
      }
    });
  } catch (_) {}
}

function getUnacknowledgedDoneTimers() {
  const alerts = [];
  if (typeof cookState === "undefined") return alerts;
  cookState.sessions.forEach((sess) => {
    sess.timers.forEach((t) => {
      if (t.done && !t.acknowledged) alerts.push({ session: sess, timer: t });
    });
  });
  return alerts;
}

function syncAlarmLoopAndOverlay() {
  const alerts = getUnacknowledgedDoneTimers();
  const overlay = document.getElementById("timer-alarm-overlay");
  const listEl = document.getElementById("timer-alarm-list");

  if (alerts.length === 0) {
    if (alarmLoopTimer) {
      clearInterval(alarmLoopTimer);
      alarmLoopTimer = null;
    }
    overlay?.classList.add("hidden");
    return;
  }

  if (listEl) {
    listEl.innerHTML = alerts
      .map(
        ({ session, timer }) =>
          `<div class="timer-alarm-row">${escapeHtml(session.recipe.title)} — ${escapeHtml(timer.label)}</div>`
      )
      .join("");
  }
  overlay?.classList.remove("hidden");

  if (!alarmLoopTimer && state.settings.timerSound) {
    playKitchenChime();
    try {
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
        navigator.vibrate([450, 150, 450, 150, 600]);
      }
    } catch (_) {}
    alarmLoopTimer = setInterval(() => {
      if (getUnacknowledgedDoneTimers().length === 0) {
        clearInterval(alarmLoopTimer);
        alarmLoopTimer = null;
        return;
      }
      if (state.settings.timerSound) playKitchenChime();
      try {
        if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
          navigator.vibrate([450, 150, 450, 150, 600]);
        }
      } catch (_) {}
    }, 1500);
  }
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
  if (fireToggle) fireToggle.checked = false;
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

function findRecipeById(recipeId) {
  if (window.__wikiPreviewRecipe && window.__wikiPreviewRecipe.id === recipeId) {
    return window.__wikiPreviewRecipe;
  }
  if (typeof communityState !== "undefined" && communityState.openPost && communityState.openPost.id === recipeId) {
    return communityState.openPost;
  }
  const local = state.recipes.find((r) => r.id === recipeId);
  if (local) return local;
  if (typeof communityState !== "undefined") {
    return communityState.posts.find((p) => p.id === recipeId) || null;
  }
  return null;
}

function adjustRecipeServings(recipeId, deltaOrReset) {
  const recipe = findRecipeById(recipeId);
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
  const textEl = document.getElementById("toast-text");
  if (textEl) textEl.textContent = message;
  else toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2600);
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
    maybeStartFirstRunWalkthrough();
  }, 360);
}

function drawFlyingIngredientSprite(ctx, type, radius) {
  ctx.save();
  switch (type) {
    case "salmon": {
      const r = radius * 1.15;
      const g = ctx.createLinearGradient(-r, -r * 0.7, r, r * 0.7);
      g.addColorStop(0, "#ff9768");
      g.addColorStop(0.6, "#ef673c");
      g.addColorStop(1, "#a83816");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-r, -r * 0.72, r * 2, r * 1.44, r * 0.35);
      ctx.fill();
      // Marbling lines
      ctx.strokeStyle = "rgba(255, 224, 200, 0.7)";
      ctx.lineWidth = 1.6;
      [-0.35, 0, 0.35].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.75, off * r);
        ctx.quadraticCurveTo(0, (off - 0.14) * r, r * 0.75, (off + 0.1) * r);
        ctx.stroke();
      });
      // Crispy sear edge
      ctx.strokeStyle = "rgba(90, 28, 10, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-r * 0.92, -r * 0.64, r * 1.84, r * 1.28);
      break;
    }
    case "shrimp": {
      ctx.fillStyle = "#ff7c54";
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0.25, Math.PI * 1.65);
      ctx.arc(radius * 0.15, radius * 0.1, radius * 0.48, Math.PI * 1.65, 0.25, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffd6c2";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.78, 0.45, Math.PI * 1.45);
      ctx.stroke();
      break;
    }
    case "tomato": {
      const tg = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 1, 0, 0, radius);
      tg.addColorStop(0, "#ff785c");
      tg.addColorStop(0.55, "#e63122");
      tg.addColorStop(1, "#8c130a");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.95, 0, Math.PI * 2);
      ctx.fill();
      // Glossy specular
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-radius * 0.32, -radius * 0.32, radius * 0.24, radius * 0.13, -0.6, 0, Math.PI * 2);
      ctx.fill();
      // Green calyx star
      ctx.strokeStyle = "#4fa346";
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(0, -radius * 0.42);
        ctx.lineTo(Math.cos(a) * radius * 0.42, -radius * 0.42 + Math.sin(a) * radius * 0.25);
        ctx.stroke();
      }
      break;
    }
    case "garlic": {
      const gg = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, 1, 0, 0, radius);
      gg.addColorStop(0, "#fff5db");
      gg.addColorStop(0.7, "#e8c482");
      gg.addColorStop(1, "#a67638");
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 1.1);
      ctx.bezierCurveTo(radius * 0.95, -radius * 0.4, radius * 0.85, radius * 0.9, 0, radius * 0.9);
      ctx.bezierCurveTo(-radius * 0.75, radius * 0.9, -radius * 0.65, -radius * 0.3, 0, -radius * 1.1);
      ctx.fill();
      break;
    }
    case "mushroom": {
      ctx.fillStyle = "#e6d2bc";
      ctx.beginPath();
      ctx.roundRect(-radius * 0.32, -radius * 0.05, radius * 0.64, radius * 0.95, 3);
      ctx.fill();
      const mg = ctx.createRadialGradient(0, -radius * 0.35, 1, 0, -radius * 0.2, radius * 1.05);
      mg.addColorStop(0, "#b88a62");
      mg.addColorStop(1, "#6b4428");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, -radius * 0.08, radius * 0.98, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "basil": {
      const bg = ctx.createLinearGradient(-radius, -radius, radius, radius);
      bg.addColorStop(0, "#76d156");
      bg.addColorStop(1, "#2a7526");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 1.15);
      ctx.quadraticCurveTo(radius * 0.95, -radius * 0.2, 0, radius * 1.05);
      ctx.quadraticCurveTo(-radius * 0.95, -radius * 0.2, 0, -radius * 1.15);
      ctx.fill();
      ctx.strokeStyle = "rgba(210, 255, 190, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.85);
      ctx.lineTo(0, radius * 0.85);
      ctx.stroke();
      break;
    }
    case "pepper": {
      ctx.strokeStyle = "#f2b729";
      ctx.lineWidth = radius * 0.38;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 245, 200, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.72, -1.8, -0.5);
      ctx.stroke();
      break;
    }
    case "scallion": {
      ctx.strokeStyle = "#6ad450";
      ctx.lineWidth = radius * 0.34;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#eaffdb";
      ctx.lineWidth = radius * 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.46, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "butter": {
      const btg = ctx.createLinearGradient(-radius, -radius, radius, radius);
      btg.addColorStop(0, "#fff29c");
      btg.addColorStop(1, "#e6b437");
      ctx.fillStyle = btg;
      ctx.beginPath();
      ctx.roundRect(-radius * 0.85, -radius * 0.65, radius * 1.7, radius * 1.3, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(-radius * 0.65, -radius * 0.45, radius * 0.9, radius * 0.25);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function playOneSecondIntro() {
  const splash = document.getElementById("intro-splash");
  const canvas = document.getElementById("intro-3d-canvas");
  const logoHud = document.getElementById("intro-phase-logo");
  if (!splash || !canvas) return;

  introActive = true;
  splash.classList.remove("intro-exit");
  logoHud.classList.remove("visible");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Prefer real WebGL PBR Three.js intro (with full GPU disposal on exit!)
  if (window.FireRecipeIntro3D?.play) {
    let fellBack = false;
    clearTimeout(introAutoTimer);
    // Safety fallback cap in case WebGL takes too long to initialize
    const safetyTimer = setTimeout(() => {
      if (introActive && !logoHud.classList.contains("visible")) {
        logoHud.classList.add("visible");
      }
    }, 2400);
    window.FireRecipeIntro3D.play({
      canvas,
      logoHud,
      reducedMotion,
      isCancelled: () => !introActive,
      onReveal: () => clearTimeout(safetyTimer),
      onComplete: () => {
        clearTimeout(safetyTimer);
        if (introActive) dismissIntroSplash();
      }
    }).then((ok) => {
      if (!ok && !fellBack && introActive) {
        fellBack = true;
        clearTimeout(safetyTimer);
        runFallbackCanvasIntro();
      }
    });
    return;
  }

  runFallbackCanvasIntro();
  function runFallbackCanvasIntro() {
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

  const flyingFoods = [
    { type: "salmon", launch: 0.05, dur: 0.42, sx: -210, sy: -210, tx: -36, ty: 2, r: 16, rot0: -1.4, rot1: 0.18 },
    { type: "shrimp", launch: 0.14, dur: 0.42, sx: 220, sy: -195, tx: 38, ty: 3, r: 15, rot0: 2.1, rot1: -0.3 },
    { type: "tomato", launch: 0.22, dur: 0.40, sx: -145, sy: -245, tx: -12, ty: -4, r: 12, rot0: -2.2, rot1: 0.1 },
    { type: "butter", launch: 0.30, dur: 0.38, sx: 10, sy: -260, tx: 4, ty: 4, r: 13, rot0: 1.5, rot1: 0.25 },
    { type: "garlic", launch: 0.38, dur: 0.40, sx: 165, sy: -230, tx: 16, ty: -5, r: 12, rot0: -1.8, rot1: 0.4 },
    { type: "mushroom", launch: 0.48, dur: 0.42, sx: -240, sy: -155, tx: -58, ty: 5, r: 13, rot0: 1.9, rot1: -0.15 },
    { type: "pepper", launch: 0.58, dur: 0.40, sx: 235, sy: -150, tx: 60, ty: -1, r: 13, rot0: -2.5, rot1: 0.5 },
    { type: "basil", launch: 0.70, dur: 0.42, sx: -95, sy: -255, tx: -20, ty: 6, r: 12, rot0: 2.4, rot1: -0.4 },
    { type: "scallion", launch: 0.82, dur: 0.40, sx: 115, sy: -240, tx: 22, ty: 6, r: 11, rot0: -1.9, rot1: 0.2 }
  ];

  const embers = Array.from({ length: 58 }, () => ({
    x: (Math.random() - 0.5) * window.innerWidth * 0.65,
    y: 40 + Math.random() * 210,
    vy: 1.1 + Math.random() * 2.6,
    vx: (Math.random() - 0.5) * 0.6,
    r: 1.0 + Math.random() * 3.8,
    alpha: 0.24 + Math.random() * 0.65,
    blur: Math.random() > 0.68,
    hue: 16 + Math.random() * 28,
    phase: Math.random() * Math.PI * 2
  }));

  const steamPlumes = Array.from({ length: 12 }, (_, i) => ({
    x: (Math.random() - 0.5) * 140,
    y: -12 - Math.random() * 140,
    r: 32 + Math.random() * 44,
    vy: 0.75 + Math.random() * 0.75,
    phase: i * 0.9
  }));

  const flameTongues = Array.from({ length: 9 }, (_, i) => ({
    offsetX: (i - 4) * 20,
    width: 28 + (4 - Math.abs(i - 4)) * 12,
    height: 98 + (4 - Math.abs(i - 4)) * 30,
    speed: 3.4 + Math.random() * 2.0,
    phase: Math.random() * Math.PI * 2
  }));

  const startTime = performance.now();
  let logoShown = false;

  function renderFrame(now) {
    if (!introActive) return;
    const elapsed = reducedMotion ? 1.0 : (now - startTime) / 1000;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2 - 48;

    ctx.clearRect(0, 0, w, h);

    const ignition = Math.min(1, Math.max(0, elapsed / 0.3));
    const easeIgnite = 1 - Math.pow(1 - ignition, 3);

    // 1. Deep cinematic radial firelight
    const auraR = 220 + easeIgnite * 260;
    const bgGlow = ctx.createRadialGradient(cx, cy + 22, 12, cx, cy + 22, auraR);
    bgGlow.addColorStop(0, `rgba(255, 136, 48, ${0.18 + easeIgnite * 0.38})`);
    bgGlow.addColorStop(0.45, `rgba(182, 54, 16, ${0.1 + easeIgnite * 0.18})`);
    bgGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. Chef gas-burner ring & multi-layered flames licking around skillet sides
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    // Blue-orange gas burner ring underneath skillet
    ctx.strokeStyle = `rgba(92, 184, 255, ${0.55 * easeIgnite})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 44, 86, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    flameTongues.forEach((ft) => {
      const sway = Math.sin(elapsed * ft.speed + ft.phase) * 14;
      const pulse = 0.88 + Math.sin(elapsed * (ft.speed * 1.4) + ft.phase) * 0.16;
      const fh = ft.height * easeIgnite * pulse;
      const fx = cx + ft.offsetX + sway * 0.45;
      const fy = cy + 38;

      const fg = ctx.createRadialGradient(fx, fy - fh * 0.25, 3, fx, fy - fh * 0.42, ft.width * 1.45);
      fg.addColorStop(0, `rgba(255, 232, 158, ${0.34 * easeIgnite})`);
      fg.addColorStop(0.32, `rgba(255, 118, 34, ${0.28 * easeIgnite})`);
      fg.addColorStop(0.75, `rgba(190, 42, 12, ${0.12 * easeIgnite})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(fx, fy - fh * 0.34, ft.width * 0.9, fh * 0.72, sway * 0.008, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 3. Rising aromatic cooking steam
    const steamAlpha = Math.min(1, Math.max(0, (elapsed - 0.25) / 0.55));
    if (steamAlpha > 0.02) {
      steamPlumes.forEach((st) => {
        if (!reducedMotion) st.y -= st.vy;
        if (st.y < -230) {
          st.y = -5;
          st.x = (Math.random() - 0.5) * 120;
        }
        const sx = cx + st.x + Math.sin(elapsed * 1.4 + st.phase) * 18;
        const sy = cy + st.y;
        const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, st.r);
        sg.addColorStop(0, `rgba(255, 240, 224, ${0.08 * steamAlpha * (1 + st.y / 280)})`);
        sg.addColorStop(1, "rgba(255, 240, 224, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 4. Seasoned cast-iron chef skillet with riveted handle + sizzling oil sheen
    ctx.save();
    ctx.translate(cx, cy + 28);
    ctx.globalAlpha = easeIgnite;

    // Skillet riveted handle extending bottom-left
    ctx.save();
    ctx.rotate(-0.22);
    const hGrad = ctx.createLinearGradient(-195, -8, -104, 12);
    hGrad.addColorStop(0, "#3b2720");
    hGrad.addColorStop(0.5, "#6b4838");
    hGrad.addColorStop(1, "#1e120d");
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = "#b87a52";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-205, -7, 102, 13, 6);
    ctx.fill();
    ctx.stroke();
    // Steel rivets & hanging eye
    ctx.fillStyle = "#d9a279";
    ctx.beginPath();
    ctx.arc(-120, -0.5, 2.5, 0, Math.PI * 2);
    ctx.arc(-132, -0.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Skillet outer shadow & deep bowl
    ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
    ctx.beginPath();
    ctx.ellipse(0, 24, 126, 23, 0, 0, Math.PI * 2);
    ctx.fill();

    const bowlGrad = ctx.createLinearGradient(0, 0, 0, 26);
    bowlGrad.addColorStop(0, "#241712");
    bowlGrad.addColorStop(1, "#0d0705");
    ctx.fillStyle = bowlGrad;
    ctx.beginPath();
    ctx.ellipse(0, 10, 114, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brushed metallic rim speculars
    const panGrad = ctx.createLinearGradient(-122, 0, 122, 0);
    panGrad.addColorStop(0, "#1c110d");
    panGrad.addColorStop(0.24, "#b5744a");
    panGrad.addColorStop(0.5, "#3a2218");
    panGrad.addColorStop(0.76, "#e89d68");
    panGrad.addColorStop(1, "#180d09");
    ctx.fillStyle = "#180f0b";
    ctx.strokeStyle = panGrad;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 118, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sizzling golden oil sheen inside the dish
    const inGrad = ctx.createRadialGradient(0, -1, 6, 0, -1, 102);
    inGrad.addColorStop(0, `rgba(255, 206, 116, ${0.46 * easeIgnite})`);
    inGrad.addColorStop(0.6, `rgba(235, 112, 42, ${0.24 * easeIgnite})`);
    inGrad.addColorStop(1, "rgba(220, 74, 24, 0)");
    ctx.fillStyle = inGrad;
    ctx.beginPath();
    ctx.ellipse(0, -1, 104, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. Realistic 3D-perspective flying food items arcing into the sizzling skillet!
    flyingFoods.forEach((item) => {
      const localT = (elapsed - item.launch) / item.dur;
      if (localT < 0) return;

      if (localT < 1) {
        const p = localT;
        const ease = 1 - Math.pow(1 - p, 2);
        const arcLift = Math.sin(p * Math.PI) * 78;
        const x = item.sx * (1 - ease) + item.tx * ease;
        const y = item.sy * (1 - ease) + item.ty * ease - arcLift;
        const zScale = 1.65 - 0.65 * ease;
        const rot = item.rot0 + (item.rot1 - item.rot0) * ease;

        // Motion trail
        ctx.save();
        ctx.globalAlpha = 0.24 * (1 - p);
        ctx.translate(x - (item.tx - item.sx) * 0.05, y + 10);
        ctx.rotate(rot - 0.2);
        ctx.scale(zScale * 0.85, zScale * 0.85);
        drawFlyingIngredientSprite(ctx, item.type, item.r);
        ctx.restore();

        // Drop shadow in skillet
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${0.28 * ease})`;
        ctx.beginPath();
        ctx.ellipse(item.tx, item.ty + 4, item.r * (0.5 + 0.5 * ease), item.r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Active flying food sprite
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(zScale, zScale);
        drawFlyingIngredientSprite(ctx, item.type, item.r);
        ctx.restore();
      } else {
        // Golden sizzle impact flare right after landing
        const sinceLand = localT - 1;
        if (sinceLand < 0.55) {
          const flareAlpha = (1 - sinceLand / 0.55) * 0.85;
          const flareR = 14 + sinceLand * 36;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const sg = ctx.createRadialGradient(item.tx, item.ty, 1, item.tx, item.ty, flareR);
          sg.addColorStop(0, `rgba(255, 240, 175, ${flareAlpha})`);
          sg.addColorStop(1, "rgba(255, 130, 42, 0)");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(item.tx, item.ty, flareR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Resting visibly inside the sizzling skillet!
        const sizzleBob = reducedMotion ? 0 : Math.sin(elapsed * 14 + item.tx) * 1.1;
        ctx.save();
        ctx.translate(item.tx, item.ty + sizzleBob);
        ctx.rotate(item.rot1);
        drawFlyingIngredientSprite(ctx, item.type, item.r * 0.92);
        ctx.restore();
      }
    });
    ctx.restore();

    // 6. Bokeh embers drifting upward
    embers.forEach((e) => {
      if (!reducedMotion) {
        e.y -= e.vy;
        e.x += e.vx + Math.sin(elapsed * 2.0 + e.phase) * 0.45;
        if (e.y < -h * 0.55) {
          e.y = 80 + Math.random() * 110;
          e.x = (Math.random() - 0.5) * 260;
        }
      }
      const ex = cx + e.x;
      const ey = cy + e.y;
      const rad = e.blur ? e.r * 3.5 : e.r * 1.9;
      const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, rad);
      eg.addColorStop(0, `hsla(${e.hue}, 100%, 76%, ${e.alpha * easeIgnite})`);
      eg.addColorStop(0.45, `hsla(${e.hue}, 95%, 56%, ${e.alpha * 0.4 * easeIgnite})`);
      eg.addColorStop(1, `hsla(${e.hue}, 95%, 45%, 0)`);
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    if ((reducedMotion || elapsed >= 0.55) && !logoShown) {
      logoShown = true;
      logoHud.classList.add("visible");
    }

    if (!reducedMotion) {
      introRafId = requestAnimationFrame(renderFrame);
    }
  }

  cancelAnimationFrame(introRafId);
  introRafId = requestAnimationFrame(renderFrame);

  clearTimeout(introAutoTimer);
  introAutoTimer = setTimeout(dismissIntroSplash, reducedMotion ? 450 : 1650);
  }
}

/* --- Calm Transparent Cozy Hearth Fire Background --- */
let ambientFireRafId = null;
let ambientResizeBound = false;
function shouldRunAmbientFire() {
  return false;
}

function applyAmbientFireSetting() {
  // Removed in v25 to eliminate unnecessary GPU/battery drain
  return;
}

function __unusedAmbientFireDisabled() {
  const canvas = document.getElementById("ambient-fire-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Render at 0.5x resolution (4x fewer pixels, virtually zero GPU heat!)
  function resize() {
    canvas.width = Math.max(320, Math.floor(window.innerWidth * 0.5));
    canvas.height = Math.max(240, Math.floor(window.innerHeight * 0.5));
  }
  resize();
  if (!ambientResizeBound) {
    ambientResizeBound = true;
    window.addEventListener("resize", resize);
  }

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
  let lastFireFrame = 0;
  function tickFire(now) {
    if (!shouldRunAmbientFire()) {
      ambientFireRafId = null;
      return;
    }
    // Throttle ambient hearth background to ~12 FPS for cool battery-friendly playback
    if (now - lastFireFrame < 82) {
      ambientFireRafId = requestAnimationFrame(tickFire);
      return;
    }
    lastFireFrame = now;
    t += 2;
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
  if (c.includes("drink") || c.includes("cocktail") || c.includes("mocktail") || c.includes("beverage")) return "Drinks";
  if (c.includes("starter") || c.includes("side") || c.includes("snack")) return "Snack";
  if (c.includes("lunch")) return "Lunch";
  return "Dinner";
}

function sanitizeHttpsImageUrl(url) {
  const s = String(url || "").trim();
  return /^https:\/\//i.test(s) ? s : DEFAULT_COVER;
}

/* ---------------------------------------------------------
   SMART AI-LIKE STEP BREAKER, TIMER DETECTOR & CHEF TIP ENGINE
   Turns dense paragraphs into clear, single-action steps!
   --------------------------------------------------------- */
function smartDetectTimerMinutes(text) {
  const s = String(text || "").toLowerCase();
  // Hours first (e.g., "2 hrs", "1.5 hours", "half an hour")
  if (/half an hour|half-hour/.test(s)) return 30;
  const hrMatch = s.match(/(\d+(?:\.\d+)?)\s*(?:-\s*\d+\s*)?(?:hr|hrs|hour|hours)\b/i);
  if (hrMatch) return Math.min(720, Math.max(15, Math.round(Number(hrMatch[1]) * 60)));

  if (/couple of min|few min/i.test(s)) return 3;
  const minMatch = s.match(/(\d+)\s*(?:-\s*\d+\s*)?(?:min|mins|minute|minutes)\b/i);
  if (minMatch) return Math.min(360, Math.max(1, Number(minMatch[1])));
  return 0;
}

function generateChefTipForStep(text) {
  const s = String(text || "").toLowerCase();
  if (/garlic/.test(s)) return "Watch garlic closely — medium-low heat keeps it sweet and golden instead of bitter.";
  if (/onion|shallot/.test(s)) return "A tiny pinch of salt helps onions soften faster and release sweet aroma.";
  if (/chill|fridge|refrigerat|marinat|rest/.test(s)) return "Resting or chilling locks in flavor and gives a firmer, easier-to-cook texture.";
  if (/sear|brown|high heat|fry/.test(s)) return "Pat ingredients dry and avoid crowding the pan so they sear crisply instead of steaming.";
  if (/simmer|boil|stew|broth/.test(s)) return "Keep a gentle lazy bubble — rapid boiling can toughen proteins and reduce sauce too fast.";
  if (/bake|oven|roast|preheat/.test(s)) return "Place the dish on the middle rack for even heat circulation, and peek through the glass first.";
  if (/food processor|blend|chop|dice|mince/.test(s)) return "Pulse in short bursts so you get an even chop without turning it into a puree.";
  if (/sieve|strain|drain/.test(s)) return "Press gently with the back of a ladle to extract every extra drop of moisture.";
  if (/knead|mix together|fold/.test(s)) return "Mix just until evenly combined so textures stay tender and never turn rubbery.";
  if (/butter|cream|egg|cheese/.test(s)) return "Lower the heat slightly before adding dairy or eggs so sauces stay silky and never split.";
  if (/noodle|pasta|spaghetti/.test(s)) return "Save a splash of starchy cooking water to help sauces cling smoothly to the noodles.";
  if (/rice/.test(s)) return "Avoid lifting the lid while rice steams — trapped steam makes every grain fluffy.";
  if (/lime|lemon|herb|basil|cilantro|garnish/.test(s)) return "Add fresh citrus and tender herbs right at the end off the heat to keep them vibrant.";
  return "Taste as you go and adjust seasoning gently before moving to the next step.";
}

function smartBreakDownSteps(rawText) {
  const clean = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];

  // 1. Split by line breaks and step numbers
  const paragraphs = clean
    .split(/\n+/)
    .map((p) => p.replace(/^(?:step\s*)?\d+[:.)\-]\s*/i, "").trim())
    .filter((p) => p.length > 4);

  const steps = [];
  paragraphs.forEach((para) => {
    // 2. Break paragraphs into single clear sentences
    const sentences = para
      .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
      .map((s) => s.trim())
      .filter((s) => s.length > 6);

    sentences.forEach((sent) => {
      // 3. Further split long compound sentences at imperative transitions
      if (sent.length > 135) {
        const subParts = sent
          .split(/;\s+|,\s+(?=(?:then|add|pour|stir|cook|fry|bake|cover|chill|drain|transfer|serve|lower|turn|whisk|mix|place|tip)\b)/i)
          .map((x) => x.trim())
          .filter((x) => x.length > 6);
        if (subParts.length > 1) {
          subParts.forEach((sp) => {
            const fixed = sp.charAt(0).toUpperCase() + sp.slice(1);
            steps.push(fixed.endsWith(".") || fixed.endsWith("!") ? fixed : fixed + ".");
          });
          return;
        }
      }
      steps.push(sent);
    });
  });

  // Merge tiny fragments (< 22 chars) with the next step
  const merged = [];
  for (let i = 0; i < steps.length; i++) {
    if (steps[i].length < 22 && i + 1 < steps.length) {
      steps[i + 1] = `${steps[i]} ${steps[i + 1]}`;
    } else {
      merged.push(steps[i]);
    }
  }
  return merged.slice(0, 18);
}

function extractTimerFromStep(text) {
  return smartDetectTimerMinutes(text);
}

function updateLibraryBadge() {
  const n = state.activeLibraries.size;
  const lbl = document.getElementById("library-badge-label");
  if (lbl) lbl.textContent = n === 5 ? "5 Libraries Active" : `${n} ${n === 1 ? "Library" : "Libraries"} Active`;
}

function setEditorSectionDropdownOpen(el, isOpen) {
  const section = el?.closest(".editor-section");
  if (section) section.classList.toggle("is-dropdown-open", Boolean(isOpen));
}

function closeDishSuggestions() {
  const box = document.getElementById("dish-suggestions");
  if (box) {
    box.classList.add("hidden");
    const libMenu = document.getElementById("library-dropdown-menu");
    const libOpen = Boolean(libMenu && !libMenu.classList.contains("hidden"));
    setEditorSectionDropdownOpen(box, libOpen);
  }
}

let sampleApisCache = null;
async function getSampleApisRecipes() {
  if (Array.isArray(sampleApisCache)) return sampleApisCache;
  try {
    const res = await fetch("https://api.sampleapis.com/recipes/recipes");
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    sampleApisCache = data
      .filter((r) => r && r.title && (r.directions || r.instructions))
      .map((r) => ({
        source: "sampleapis",
        strMeal: r.title,
        strArea: r.cuisine || "Global",
        strCategory: r.course || "Dinner",
        strMealThumb: sanitizeHttpsImageUrl(r.photoUrl),
        rawSample: r
      }));
    return sampleApisCache;
  } catch (_) {
    return [];
  }
}

// Unified Search across ALL 5 zero-config recipe libraries!
async function searchWorldDishes(query) {
  const box = document.getElementById("dish-suggestions");
  if (!query || query.length < 2) {
    closeDishSuggestions();
    return;
  }

  if (state.activeLibraries.size === 0) {
    box.innerHTML = `<div class="smart-status-row">Enable at least 1 library in the badge dropdown above.</div>`;
    box.classList.remove("hidden");
    setEditorSectionDropdownOpen(box, true);
    return;
  }

  box.innerHTML = `<div class="smart-status-row">Searching active recipe libraries...</div>`;
  box.classList.remove("hidden");
  setEditorSectionDropdownOpen(box, true);

  const results = [];
  const qLower = query.toLowerCase();

  // 1. Built-in Asian & World Classics (Instant!)
  if (state.activeLibraries.has("fireclassics")) {
    FIRE_CLASSICS.forEach((m) => {
      const hay = `${m.strMeal} ${m.strArea} ${m.strCategory}`.toLowerCase();
      if (hay.includes(qLower)) results.push(m);
    });
  }

  const fetches = [];

  // 1a. Unitools World Atlas (501 dishes from 120+ countries w/ nativeName, macros & real photos!)
  if (state.activeLibraries.has("unitools") && typeof getUnitoolsRecipes === "function") {
    fetches.push(
      getUnitoolsRecipes().then((list) => {
        list
          .filter((r) => {
            const hay = `${r.strMeal} ${r.nativeName || ""} ${r.strArea} ${r.strCategory} ${r.strTags || ""}`.toLowerCase();
            return hay.includes(qLower);
          })
          .slice(0, 6)
          .forEach((r) => results.push(r));
      })
    );
  }

  // 1b. RecipeDB Open Collection (561 recipes with built-in macros!)
  if (state.activeLibraries.has("recipedb") && typeof getRecipeDbRecipes === "function") {
    fetches.push(
      getRecipeDbRecipes().then((list) => {
        list
          .filter((r) => {
            const hay = `${r.strMeal} ${r.strArea} ${r.strCategory} ${r.strTags || ""}`.toLowerCase();
            return hay.includes(qLower);
          })
          .slice(0, 5)
          .forEach((r) => results.push(r));
      })
    );
  }

  // 1c. BBC Good Food Open Collection (1,617 full detailed recipes!)
  if (state.activeLibraries.has("bbcgoodfood") && typeof getBbcGoodFoodRecipes === "function") {
    fetches.push(
      getBbcGoodFoodRecipes().then((list) => {
        list
          .filter((r) => {
            const hay = `${r.strMeal} ${r.strCategory} ${r.rawBbc?.Description || ""}`.toLowerCase();
            return hay.includes(qLower);
          })
          .slice(0, 6)
          .forEach((r) => results.push(r));
      })
    );
  }

  // 2. TheMealDB Global
  if (state.activeLibraries.has("themealdb")) {
    fetches.push(
      fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => {
          (d.meals || []).slice(0, 5).forEach((m) =>
            results.push({ ...m, strMealThumb: sanitizeHttpsImageUrl(m.strMealThumb), source: "themealdb" })
          );
        })
        .catch(() => {})
    );
  }

  // 3. DummyJSON Kitchen (includes calories & prep/cook times!)
  if (state.activeLibraries.has("dummyjson")) {
    fetches.push(
      fetch(`https://dummyjson.com/recipes/search?q=${encodeURIComponent(query)}&limit=4`)
        .then((r) => r.json())
        .then((d) => {
          (d.recipes || []).forEach((r) =>
            results.push({
              source: "dummyjson",
              strMeal: r.name,
              strArea: r.cuisine || "Global",
              strCategory: (r.mealType && r.mealType[0]) || "Dinner",
              strMealThumb: sanitizeHttpsImageUrl(r.image),
              rawDummy: r
            })
          );
        })
        .catch(() => {})
    );
  }

  // 4. SampleAPIs World Cookbook
  if (state.activeLibraries.has("sampleapis")) {
    fetches.push(
      getSampleApisRecipes().then((list) => {
        list
          .filter((r) => {
            const hay = `${r.strMeal} ${r.strArea} ${r.strCategory} ${r.rawSample?.tags || ""}`.toLowerCase();
            return hay.includes(qLower);
          })
          .slice(0, 4)
          .forEach((item) => results.push(item));
      })
    );
  }

  // 5. TheCocktailDB Drinks & Pairings
  if (state.activeLibraries.has("thecocktaildb")) {
    fetches.push(
      fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => {
          (d.drinks || []).slice(0, 4).forEach((dr) =>
            results.push({
              ...dr,
              source: "thecocktaildb",
              strMeal: dr.strDrink,
              strArea: dr.strAlcoholic || "Drink",
              strCategory: "Drinks",
              strMealThumb: sanitizeHttpsImageUrl(dr.strDrinkThumb)
            })
          );
        })
        .catch(() => {})
    );
  }

  await Promise.all(fetches);
  state.lastWorldMeals = results.slice(0, 14);

  if (state.lastWorldMeals.length === 0) {
    box.innerHTML = `<div class="smart-status-row">No match for "${escapeHtml(query)}" — keep typing to create your own dish!</div>`;
    return;
  }

  const srcLabels = {
    fireclassics: "FireRecipe",
    themealdb: "TheMealDB",
    dummyjson: "DummyJSON",
    sampleapis: "SampleAPIs",
    thecocktaildb: "CocktailDB"
  };
  box.innerHTML = state.lastWorldMeals
    .map(
      (m, idx) => `
      <button type="button" class="smart-item" data-world-meal-idx="${idx}" role="option">
        <img class="smart-item-thumb" src="${escapeHtml(sanitizeHttpsImageUrl(m.strMealThumb))}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
        <span class="smart-item-info">
          <strong>${escapeHtml(m.strMeal)}</strong>
          <small>${escapeHtml(m.strArea || "Global")} • ${escapeHtml(m.strCategory || "Dish")} • ${srcLabels[m.source] || "Global"}</small>
        </span>
        <span class="smart-item-pill">Auto-Fill</span>
      </button>
    `
    )
    .join("");
}

// Cuisine / Nation & Food-Type Discovery Browser across ALL 5 active libraries!
async function discoverDishesByFilter(type, value) {
  const resBox = document.getElementById("discover-results");
  resBox.classList.remove("hidden");
  resBox.innerHTML = `<div class="smart-status-row">Loading ${escapeHtml(value)} dishes...</div>`;

  const found = [];
  const fetches = [];
  const valLower = String(value || "").toLowerCase();

  if (type === "surprise") {
    if (state.activeLibraries.has("fireclassics")) {
      const shuffled = [...FIRE_CLASSICS].sort(() => Math.random() - 0.5).slice(0, 2);
      shuffled.forEach((m) => found.push(m));
    }
    if (state.activeLibraries.has("themealdb")) {
      fetches.push(
        fetch("https://www.themealdb.com/api/json/v1/1/random.php")
          .then((r) => r.json())
          .then((d) => {
            if (d.meals && d.meals[0]) {
              found.push({ ...d.meals[0], strMealThumb: sanitizeHttpsImageUrl(d.meals[0].strMealThumb), source: "themealdb" });
            }
          })
          .catch(() => {})
      );
    }
    if (state.activeLibraries.has("dummyjson")) {
      fetches.push(
        fetch("https://dummyjson.com/recipes?limit=25")
          .then((r) => r.json())
          .then((d) => {
            const list = d.recipes || [];
            if (list.length) {
              const r = list[Math.floor(Math.random() * list.length)];
              found.push({
                source: "dummyjson",
                strMeal: r.name,
                strArea: r.cuisine || "Global",
                strCategory: (r.mealType && r.mealType[0]) || "Dinner",
                strMealThumb: sanitizeHttpsImageUrl(r.image),
                rawDummy: r
              });
            }
          })
          .catch(() => {})
      );
    }
    if (state.activeLibraries.has("sampleapis")) {
      fetches.push(
        getSampleApisRecipes().then((list) => {
          if (list.length) found.push(list[Math.floor(Math.random() * list.length)]);
        })
      );
    }
    if (state.activeLibraries.has("thecocktaildb")) {
      fetches.push(
        fetch("https://www.thecocktaildb.com/api/json/v1/1/random.php")
          .then((r) => r.json())
          .then((d) => {
            const dr = d.drinks?.[0];
            if (dr) {
              found.push({
                ...dr,
                source: "thecocktaildb",
                strMeal: dr.strDrink,
                strArea: dr.strAlcoholic || "Drink",
                strCategory: "Drinks",
                strMealThumb: sanitizeHttpsImageUrl(dr.strDrinkThumb)
              });
            }
          })
          .catch(() => {})
      );
    }
  } else {
    // 1. Built-in Classics
    if (state.activeLibraries.has("fireclassics")) {
      FIRE_CLASSICS.forEach((m) => {
        if (
          (type === "area" && m.strArea.toLowerCase() === valLower) ||
          (type === "category" && m.strCategory.toLowerCase() === valLower)
        ) {
          found.push(m);
        }
      });
    }

    // 2. TheMealDB by Nation/Area or Category
    if (state.activeLibraries.has("themealdb") && valLower !== "drinks") {
      const param = type === "area" ? `a=${encodeURIComponent(value)}` : `c=${encodeURIComponent(value === "Comfort" ? "Beef" : value)}`;
      fetches.push(
        fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?${param}`)
          .then((r) => r.json())
          .then((d) => {
            (d.meals || []).slice(0, 4).forEach((m) =>
              found.push({
                source: "themealdb-lite",
                idMeal: m.idMeal,
                strMeal: m.strMeal,
                strArea: type === "area" ? value : "Global",
                strCategory: type === "category" ? value : "Dish",
                strMealThumb: sanitizeHttpsImageUrl(m.strMealThumb)
              })
            );
          })
          .catch(() => {})
      );
    }

    // 3. DummyJSON Kitchen wired into discovery chips!
    if (state.activeLibraries.has("dummyjson") && valLower !== "drinks") {
      let djUrl = "https://dummyjson.com/recipes?limit=30";
      if (type === "category") {
        if (valLower === "dessert") djUrl = "https://dummyjson.com/recipes/meal-type/dessert?limit=6";
        else if (valLower === "starter") djUrl = "https://dummyjson.com/recipes/meal-type/snack?limit=6";
        else if (valLower === "vegetarian") djUrl = "https://dummyjson.com/recipes/tag/Vegetarian?limit=6";
      }
      fetches.push(
        fetch(djUrl)
          .then((r) => r.json())
          .then((d) => {
            const list = (d.recipes || []).filter((r) => {
              if (type === "area") {
                return `${r.cuisine || ""} ${(r.tags || []).join(" ")}`.toLowerCase().includes(valLower);
              }
              if (valLower === "seafood") {
                return `${r.name} ${(r.tags || []).join(" ")} ${(r.ingredients || []).join(" ")}`.toLowerCase().includes("shrimp") ||
                  `${r.name} ${(r.tags || []).join(" ")}`.toLowerCase().includes("salmon");
              }
              if (valLower === "comfort") {
                return `${r.name} ${(r.tags || []).join(" ")}`.toLowerCase().match(/soup|curry|pasta|stew|chili|butter/);
              }
              return true;
            });
            list.slice(0, 4).forEach((r) =>
              found.push({
                source: "dummyjson",
                strMeal: r.name,
                strArea: r.cuisine || "Global",
                strCategory: (r.mealType && r.mealType[0]) || "Dinner",
                strMealThumb: sanitizeHttpsImageUrl(r.image),
                rawDummy: r
              })
            );
          })
          .catch(() => {})
      );
    }

    // 4. SampleAPIs World Cookbook
    if (state.activeLibraries.has("sampleapis") && valLower !== "drinks") {
      fetches.push(
        getSampleApisRecipes().then((list) => {
          list
            .filter((item) => {
              const r = item.rawSample;
              const hay = `${r.title} ${r.cuisine || ""} ${r.course || ""} ${r.tags || ""} ${r.mainIngredient || ""}`.toLowerCase();
              if (type === "area") return hay.includes(valLower);
              if (valLower === "comfort") return /stew|soup|pasta|casserole|chili|roast/.test(hay);
              if (valLower === "starter") return /appetizer|snack|side|starter|salad/.test(hay);
              return hay.includes(valLower);
            })
            .slice(0, 4)
            .forEach((item) => found.push(item));
        })
      );
    }

    // 5. TheCocktailDB Drinks & Pairings
    if (state.activeLibraries.has("thecocktaildb") && (valLower === "drinks" || valLower === "starter")) {
      fetches.push(
        fetch("https://www.thecocktaildb.com/api/json/v1/1/filter.php?c=Cocktail")
          .then((r) => r.json())
          .then((d) => {
            (d.drinks || []).slice(0, 6).forEach((dr) =>
              found.push({
                source: "thecocktaildb-lite",
                idDrink: dr.idDrink,
                strMeal: dr.strDrink,
                strArea: "Cocktail",
                strCategory: "Drinks",
                strMealThumb: sanitizeHttpsImageUrl(dr.strDrinkThumb)
              })
            );
          })
          .catch(() => {})
      );
    }
  }

  await Promise.all(fetches);
  state.lastWorldMeals = found.slice(0, 10);

  if (state.lastWorldMeals.length === 0) {
    resBox.innerHTML = `<div class="smart-status-row">No dishes found for ${escapeHtml(value)}. Try another chip or enable more libraries!</div>`;
    return;
  }

  resBox.innerHTML = state.lastWorldMeals
    .map(
      (m, i) => `
      <button type="button" class="discover-card-btn" data-world-meal-idx="${i}">
        <img src="${escapeHtml(sanitizeHttpsImageUrl(m.strMealThumb))}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
        <span>
          <strong>${escapeHtml(m.strMeal)}</strong>
          <small>${escapeHtml(m.strArea || value)}</small>
        </span>
      </button>
    `
    )
    .join("");
}

async function applyWorldMealToEditor(meal) {
  closeDishSuggestions();

  // Fetch full details if lightweight search result
  if (meal.source === "themealdb-lite" && meal.idMeal) {
    showToast(`Loading ${meal.strMeal}...`);
    try {
      const d = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(meal.idMeal)}`).then((r) => r.json());
      if (d.meals && d.meals[0]) {
        meal = { ...d.meals[0], strMealThumb: sanitizeHttpsImageUrl(d.meals[0].strMealThumb), source: "themealdb" };
      }
    } catch (_) {}
  } else if (meal.source === "thecocktaildb-lite" && meal.idDrink) {
    showToast(`Loading ${meal.strMeal}...`);
    try {
      const d = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(meal.idDrink)}`).then((r) => r.json());
      const dr = d.drinks?.[0];
      if (dr) {
        meal = {
          ...dr,
          source: "thecocktaildb",
          strMeal: dr.strDrink,
          strArea: dr.strAlcoholic || "Drink",
          strCategory: "Drinks",
          strMealThumb: sanitizeHttpsImageUrl(dr.strDrinkThumb)
        };
      }
    } catch (_) {}
  }

  document.getElementById("recipe-title-input").value = meal.strMeal || "";
  document.getElementById("recipe-category-input").value = mapWorldCategory(meal.strCategory);

  const tagParts = [meal.strArea, meal.strCategory]
    .concat((meal.strTags || "").split(","))
    .map((s) => (s || "").trim())
    .filter(Boolean);
  document.getElementById("recipe-tags-input").value = Array.from(new Set(tagParts)).join(", ");
  document.getElementById("recipe-desc-input").value = `${meal.strArea || "Global"} ${(meal.strCategory || "dish").toLowerCase()} auto-filled in metric units with smart step-by-step guidance.`;

  // Photo
  state.editorPhotoData = "";
  const thumb = meal.strMealThumb || "";
  document.getElementById("photo-url-input").value = thumb;
  setEditorPhotoPreview(thumb, "Loaded dish photo.");

  const ingContainer = document.getElementById("ingredients-builder");
  const stepContainer = document.getElementById("steps-builder");
  ingContainer.innerHTML = "";
  stepContainer.innerHTML = "";

  // Clear previous nutrition values so switching to a drink or unestimated dish never leaves stale macros
  ["nutri-kcal-input", "nutri-protein-input", "nutri-fat-input", "nutri-carbs-input", "nutri-sugar-input"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });

  if (meal.source === "unitools" && meal.rawUnitools) {
    const r = meal.rawUnitools;
    const enText = (v) => (v && typeof v === "object" ? v.en || v.ru || "" : String(v || ""));
    document.getElementById("recipe-desc-input").value = enText(r.summary) || document.getElementById("recipe-desc-input").value;
    document.getElementById("recipe-prep-input").value = Math.max(0, Number(r.prepMinutes) || 15);
    document.getElementById("recipe-cook-input").value = Math.max(0, Number(r.cookMinutes) || 25);
    document.getElementById("recipe-servings-input").value = Math.max(1, Number(r.baseServings) || 4);
    (Array.isArray(r.ingredients) ? r.ingredients : []).forEach((ing) => {
      if (typeof ing === "string") {
        const m = parseMeasureToMetric(ing, ing);
        ingContainer.appendChild(createIngredientRowEl({ amount: m.amount, unit: m.unit, name: ing }));
      } else if (ing && (ing.name || ing.item)) {
        const ingName = enText(ing.name || ing.item);
        const amt = Number(ing.quantity ?? ing.amount ?? 0) || 100;
        const unit = String(ing.unit || "g").trim();
        const m = parseMeasureToMetric(`${amt} ${unit}`, ingName);
        ingContainer.appendChild(createIngredientRowEl({ amount: m.amount, unit: m.unit, name: ingName }));
      }
    });
    const stepsArr = Array.isArray(r.steps)
      ? r.steps.map((s) => (typeof s === "string" ? s : enText(s.text || s.instruction))).filter(Boolean)
      : smartBreakDownSteps(enText(r.steps));
    (stepsArr.length ? stepsArr : ["Prepare and cook according to taste."]).forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
    const n = r.nutritionPerServing;
    if (n && typeof n === "object") {
      if (n.calories || n.kcal) document.getElementById("nutri-kcal-input").value = Math.round(Number(n.calories || n.kcal));
      if (n.proteinG || n.protein) document.getElementById("nutri-protein-input").value = Math.round(Number(n.proteinG || n.protein));
      if (n.fatG || n.fat) document.getElementById("nutri-fat-input").value = Math.round(Number(n.fatG || n.fat));
      if (n.carbsG || n.carbs) document.getElementById("nutri-carbs-input").value = Math.round(Number(n.carbsG || n.carbs));
      if (n.sugarG || n.sugar) document.getElementById("nutri-sugar-input").value = Math.round(Number(n.sugarG || n.sugar));
    }
  } else if (meal.source === "bbcgoodfood" && meal.rawBbc) {
    const r = meal.rawBbc;
    document.getElementById("recipe-desc-input").value = r.Description || document.getElementById("recipe-desc-input").value;
    document.getElementById("recipe-prep-input").value = 15;
    document.getElementById("recipe-cook-input").value = 25;
    document.getElementById("recipe-servings-input").value = 4;
    (Array.isArray(r.Ingredients) ? r.Ingredients : []).forEach((line) => {
      const m = parseMeasureToMetric(line, line);
      const cleanName = String(line).replace(/^[\d\s\/.,]+(?:cups?|tbsp|tsp|oz|lbs?|g|kg|ml|l|cloves?|pinch)?\s*/i, "").trim() || line;
      ingContainer.appendChild(createIngredientRowEl({ amount: m.amount, unit: m.unit, name: cleanName }));
    });
    const methodText = Array.isArray(r.Method) ? r.Method.join("\n") : String(r.Method || "");
    const broken = smartBreakDownSteps(methodText);
    (broken.length ? broken : ["Prepare and cook according to taste."]).forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
  } else if (meal.source === "recipedb" && meal.rawRecipeDb) {
    const r = meal.rawRecipeDb;
    document.getElementById("recipe-prep-input").value = Math.max(0, Math.round((Number(r.preptime) || 600) / 60));
    document.getElementById("recipe-cook-input").value = Math.max(0, Math.round((Number(r.cooktime) || 1200) / 60));
    document.getElementById("recipe-servings-input").value = Math.max(1, parseInt(r.servings, 10) || 4);
    const ingLines = Array.isArray(r.ingredients) ? r.ingredients : [];
    ingLines.forEach((line) => {
      const m = parseMeasureToMetric(line, line);
      const cleanName = String(line).replace(/^[\d\s\/.,]+(?:cups?|tbsp|tsp|oz|lbs?|g|kg|ml|l|cloves?|pinch)?\s*/i, "").trim() || line;
      ingContainer.appendChild(createIngredientRowEl({ amount: m.amount, unit: m.unit, name: cleanName }));
    });
    const broken = smartBreakDownSteps(r.instructions || "");
    (broken.length ? broken : ["Prepare and cook according to taste."]).forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
    const perServ = Math.max(1, parseInt(r.servings, 10) || 4);
    const numOrEmpty = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.round(Number(v) / perServ) : "");
    document.getElementById("nutri-kcal-input").value = numOrEmpty(r.calories);
    document.getElementById("nutri-protein-input").value = numOrEmpty(r.protein);
    document.getElementById("nutri-fat-input").value = numOrEmpty(r.fat);
    document.getElementById("nutri-carbs-input").value = numOrEmpty(r.carbs);
    document.getElementById("nutri-sugar-input").value = numOrEmpty(r.sugar);
  } else if (meal.source === "fireclassics") {
    document.getElementById("recipe-prep-input").value = meal.prepMinutes || 15;
    document.getElementById("recipe-cook-input").value = meal.cookMinutes || 20;
    document.getElementById("recipe-servings-input").value = meal.servings || 4;
    meal.ingredients.forEach((ing) => ingContainer.appendChild(createIngredientRowEl(ing)));
    meal.steps.forEach((st, idx) =>
      stepContainer.appendChild(
        createStepRowEl(
          { text: st.text, timerMinutes: st.timerMinutes || smartDetectTimerMinutes(st.text), tip: st.tip || generateChefTipForStep(st.text) },
          idx
        )
      )
    );
  } else if (meal.source === "dummyjson" && meal.rawDummy) {
    const r = meal.rawDummy;
    document.getElementById("recipe-prep-input").value = r.prepTimeMinutes || 15;
    document.getElementById("recipe-cook-input").value = r.cookTimeMinutes || 20;
    document.getElementById("recipe-servings-input").value = r.servings || 4;
    (r.ingredients || []).forEach((line) => {
      const m = parseMeasureToMetric(line, line);
      const cleanName = line.replace(/^[\d\s\/.,]+(?:cups?|tbsp|tsp|oz|lbs?|g|kg|ml|l|cloves?|pinch)?\s*/i, "").trim() || line;
      ingContainer.appendChild(createIngredientRowEl({ amount: m.amount, unit: m.unit, name: cleanName }));
    });
    const broken = smartBreakDownSteps((r.instructions || []).join("\n"));
    broken.forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
    if (r.caloriesPerServing) {
      document.getElementById("nutri-kcal-input").value = r.caloriesPerServing;
    }
  } else if (meal.source === "sampleapis" && meal.rawSample) {
    const r = meal.rawSample;
    document.getElementById("recipe-prep-input").value = parseInt(r.prepTime, 10) || 15;
    document.getElementById("recipe-cook-input").value = parseInt(r.cookTime, 10) || 25;
    document.getElementById("recipe-servings-input").value = parseInt(r.servings, 10) || 4;
    const ingLines = Array.isArray(r.ingredients)
      ? r.ingredients
      : String(r.ingredients || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    ingLines.forEach((line) => {
      const m = parseMeasureToMetric(line, line);
      const cleanName = line.replace(/^[\d\s\/.,]+(?:cups?|tbsp|tsp|oz|lbs?|g|kg|ml|l|cloves?|pinch)?\s*/i, "").trim() || line;
      ingContainer.appendChild(createIngredientRowEl({ amount: m.amount, unit: m.unit, name: cleanName }));
    });
    const broken = smartBreakDownSteps(r.directions || r.instructions || "");
    (broken.length ? broken : ["Prepare and cook according to taste."]).forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
    if (r.calories && !isNaN(Number(r.calories))) {
      document.getElementById("nutri-kcal-input").value = Number(r.calories);
    }
  } else if (meal.source === "thecocktaildb") {
    document.getElementById("recipe-prep-input").value = 5;
    document.getElementById("recipe-cook-input").value = 0;
    document.getElementById("recipe-servings-input").value = 1;
    for (let i = 1; i <= 15; i++) {
      const ingName = (meal[`strIngredient${i}`] || "").trim();
      const rawMeasure = (meal[`strMeasure${i}`] || "").trim();
      if (!ingName) continue;
      const { amount, unit } = parseMeasureToMetric(rawMeasure || "30 ml", ingName);
      ingContainer.appendChild(createIngredientRowEl({ amount, unit, name: ingName }));
    }
    const broken = smartBreakDownSteps(meal.strInstructions || "");
    (broken.length ? broken : ["Combine chilled ingredients and serve immediately."]).forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
  } else {
    document.getElementById("recipe-prep-input").value = 15;
    document.getElementById("recipe-cook-input").value = 25;
    document.getElementById("recipe-servings-input").value = 4;
    for (let i = 1; i <= 20; i++) {
      const ingName = (meal[`strIngredient${i}`] || "").trim();
      const rawMeasure = (meal[`strMeasure${i}`] || "").trim();
      if (!ingName) continue;
      const { amount, unit } = parseMeasureToMetric(rawMeasure, ingName);
      ingContainer.appendChild(createIngredientRowEl({ amount, unit, name: ingName }));
    }
    const broken = smartBreakDownSteps(meal.strInstructions || "");
    (broken.length ? broken : ["Prepare and cook according to taste."]).forEach((text, idx) =>
      stepContainer.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, idx)
      )
    );
  }

  if (ingContainer.children.length === 0) ingContainer.appendChild(createIngredientRowEl({ unit: "g" }));
  state.editorSourceOrigin = "library";
  state.editorIsAutoFilled = true;
  state.editorSourceLibrary = meal.source || "Global Library";
  autoCalculateNutrition(false);
  showToast(`Loaded "${meal.strMeal}"`);
}

/* ---------------------------------------------------------
   8. RENDERING FUNCTIONS (Zero-Emoji Liquid Glass UI)
   --------------------------------------------------------- */
function renderCategories() {
  const container = document.getElementById("category-pills");
  if (container) {
    container.innerHTML = CATEGORIES.map((cat) => {
      const isActive = state.activeCategory === cat.id;
      const displayLabel = typeof trCat === "function" ? trCat(cat.label) : cat.label;
      return `
        <button
          type="button"
          class="pill-btn ${isActive ? "active" : ""}"
          data-category="${escapeHtml(cat.id)}"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
        >
          ${cat.icon ? `<span class="icon-svg" aria-hidden="true">${cat.icon}</span>` : ""}
          <span>${escapeHtml(displayLabel)}</span>
        </button>
      `;
    }).join("");
  }

  if (typeof updateSlidingNavIndicators === "function") {
    updateSlidingNavIndicators();
  }
}

function updateViewModeUI() {
  const mode = VIEW_META[state.viewMode] ? state.viewMode : "big";
  const gridEl = document.getElementById("recipe-grid");
  gridEl.classList.remove("view-big", "view-small", "view-list");
  gridEl.classList.add(`view-${mode}`);

  const meta = VIEW_META[mode];
  document.getElementById("view-trigger-icon").innerHTML = meta.svg;
  const viewKey = mode === "big" ? "gallery" : mode === "small" ? "compact" : "list";
  document.getElementById("view-trigger-label").textContent = t(viewKey, meta.label);

  document.querySelectorAll("#view-dropdown-menu .popover-item").forEach((item) => {
    const active = item.dataset.view === mode;
    item.classList.toggle("active", active);
    item.setAttribute("aria-checked", String(active));
  });
  if (typeof syncAzScrubBar === "function") syncAzScrubBar();
}

function closeViewDropdown({ restoreFocus = false } = {}) {
  const menu = document.getElementById("view-dropdown-menu");
  const btn = document.getElementById("view-dropdown-btn");
  if (menu && !menu.classList.contains("hidden")) {
    menu.classList.add("hidden");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (restoreFocus && btn) {
      try {
        btn.focus({ preventScroll: true });
      } catch (_) {}
    }
  }
}

function closeLibraryDropdown({ restoreFocus = false } = {}) {
  const menu = document.getElementById("library-dropdown-menu");
  const btn = document.getElementById("library-dropdown-btn");
  if (menu && !menu.classList.contains("hidden")) {
    menu.classList.add("hidden");
    if (btn) btn.setAttribute("aria-expanded", "false");
    const dishBox = document.getElementById("dish-suggestions");
    const dishOpen = Boolean(dishBox && !dishBox.classList.contains("hidden"));
    setEditorSectionDropdownOpen(menu, dishOpen);
    if (restoreFocus && btn) {
      try {
        btn.focus({ preventScroll: true });
      } catch (_) {}
    }
  }
}

function getFilteredRecipes() {
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = state.recipes.filter((recipe) => {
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

  const sortMode = state.sortBy || (state.viewMode === "list" ? "az" : "latest");
  const sorted = [...filtered];
  if (sortMode === "az") {
    sorted.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" }));
  } else if (sortMode === "oldest") {
    sorted.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
  } else {
    sorted.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
  }
  return sorted;
}

function renderRecipeGrid() {
  const gridEl = document.getElementById("recipe-grid");
  const emptyEl = document.getElementById("empty-state");
  const countEl = document.getElementById("recipe-count");
  const commBar = document.getElementById("community-toolbar");
  const loadMoreWrap = document.getElementById("community-load-more-wrap");

  // Shared Compact default across both Dishes & Favorites (manual View choice applies globally!)
  const catGroup = state.activeCategory === "Community" ? "Community" : "Cookbook";
  if (state._lastAutoCat !== catGroup) {
    if (state._lastAutoCat !== null && catGroup === "Cookbook" && !state.viewMode) {
      state.viewMode = "small";
    }
    state._lastAutoCat = catGroup;
  }
  if (!state.viewMode) state.viewMode = "small";

  updateViewModeUI();

  if (state.activeCategory === "Community") {
    commBar?.classList.remove("hidden");
    renderCommunityGrid(gridEl, emptyEl, countEl, loadMoreWrap);
    return;
  }

  commBar?.classList.add("hidden");
  loadMoreWrap?.classList.add("hidden");

  const filtered = getFilteredRecipes();
  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? t("dish", "dish") : t("dishes", "dishes")}`;

  if (filtered.length === 0) {
    gridEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");

  gridEl.innerHTML = filtered
    .map((recipe, cardIdx) => {
      const totalMins = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
      const timerCount = (recipe.steps || []).filter((s) => s.timerMinutes > 0).length;
      const photoSrc = recipe.photo || DEFAULT_COVER;
      const dispTitle = trDish(recipe.title);
      const dispDesc = trDish(recipe.description || "");
      const dispCat = trCat(recipe.category || "Dish");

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
            const shortName = trDish(ing.name.split("(")[0].split(",")[0].trim());
            return `<span class="ing-chip"><strong>${escapeHtml(metricQty)}</strong> ${escapeHtml(shortName)}</span>`;
          })
          .join("");

        ingPreviewSection = `
          <div class="card-ing-preview" aria-label="Scaled key ingredients">
            ${chips}
            ${extraCount > 0 ? `<span class="ing-chip-more">+${extraCount}</span>` : ""}
          </div>
        `;
      }

      const servLbl = currentServings === 1 ? t("servingSingular", "serving") : t("servingPlural", "servings");
      const timerLbl = timerCount === 1 ? t("timer", "timer") : t("timers", "timers");

      const alphaChar = String(dispTitle || "#").trim().charAt(0).toUpperCase();
      const alphaKey = /[A-Z]/.test(alphaChar) ? alphaChar : "#";

      return `
        <article
          class="recipe-card liquid-glass"
          data-recipe-id="${escapeHtml(recipe.id)}"
          data-alpha="${escapeHtml(alphaKey)}"
          tabindex="0"
          role="button"
          aria-label="Open ${escapeHtml(dispTitle)}"
        >
          <div class="card-cover">
            <span class="card-category-tag">${escapeHtml(dispCat)}</span>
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
              alt="${escapeHtml(dispTitle)}"
              loading="${cardIdx === 0 ? "eager" : "lazy"}"
              decoding="async"
              ${cardIdx === 0 ? 'fetchpriority="high"' : ""}
              onerror="this.onerror=null;this.src='assets/default-dish.svg';"
            />
          </div>

          <div class="card-body">
            <div class="list-row-main">
              <h2 class="card-title">${escapeHtml(dispTitle)}</h2>
              <div class="list-row-sub">${escapeHtml(dispCat)} • ${totalMins}m • ${currentServings} ${escapeHtml(servLbl)}</div>
            </div>
            <button
              type="button"
              class="list-fav-btn ${recipe.favorite ? "is-fav" : ""}"
              data-fav-id="${escapeHtml(recipe.id)}"
              aria-label="${recipe.favorite ? "Remove from favorites" : "Add to favorites"}"
              title="Toggle favorite"
            >
              ${recipe.favorite ? ICONS.heartFilled : ICONS.heartOutline}
            </button>
            <p class="card-desc">${escapeHtml(dispDesc)}</p>

            ${nutritionHtml}
            ${
              state.settings.showCardNutrition && recipe.nutrition?.kcal
                ? `<div class="compact-nutri-row"><span>${Math.round(recipe.nutrition.kcal)} kcal</span>${recipe.nutrition.protein ? `<span>${Math.round(recipe.nutrition.protein)}g pro</span>` : ""}${recipe.nutrition.fat ? `<span>${Math.round(recipe.nutrition.fat)}g fat</span>` : ""}</div>`
                : ""
            }
            ${ingPreviewSection}

            <div class="card-meta">
              <div class="meta-left">
                <span class="meta-chip-inline">${ICONS.clock} ${totalMins}m</span>
                <span class="compact-servings-pill">${recipe.servings || currentServings} ${escapeHtml(servLbl)}</span>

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
                    ${currentServings} ${escapeHtml(servLbl)}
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
                  ? `<span class="timer-pill">${ICONS.timer} ${timerCount} ${escapeHtml(timerLbl)}</span>`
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
function openRecipeModal(recipeId, { communityPost = null } = {}) {
  const recipe = communityPost || state.recipes.find((r) => r.id === recipeId);
  if (!recipe) return;
  if (typeof communityState !== "undefined") {
    communityState.openPost = communityPost || null;
  }
  captureOverlayFocus("recipe");
  state.openRecipeId = recipe.id;
  renderRecipeModal();
  const modal = document.getElementById("recipe-modal");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  pushOverlayHistory("recipe");
  focusInitialOverlayElement(modal, "#close-modal-btn");
}

function closeRecipeModal({ skipHistory = false, restoreFocus = true, fromPopstate = false } = {}) {
  if (!state.openRecipeId && document.getElementById("recipe-modal").classList.contains("hidden")) return;
  state.openRecipeId = null;
  window.__wikiPreviewRecipe = null;
  window.__wikiPreviewItem = null;
  if (typeof communityState !== "undefined") communityState.openPost = null;
  document.getElementById("recipe-modal").classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  if (!skipHistory) popOverlayHistory("recipe", fromPopstate);
  if (restoreFocus) restoreOverlayFocus("recipe");
}

function setSettingsModalTab(tab = "account") {
  const mode = tab === "settings" ? "settings" : "account";
  document.querySelectorAll("[data-settings-tab]").forEach((b) => {
    const act = b.dataset.settingsTab === mode;
    b.classList.toggle("active", act);
    b.setAttribute("aria-selected", String(act));
  });
  document.querySelectorAll("[data-settings-tab-panel]").forEach((p) => {
    p.classList.toggle("hidden", p.dataset.settingsTabPanel !== mode);
  });
}

function openSettingsModal(initialTab = "account", { asPage = false } = {}) {
  closeViewDropdown();
  if (asPage) {
    closeEditorModal({ fromPopstate: true });
    document.body.classList.add("is-page-account");
    document.body.classList.remove("is-page-new");
  } else {
    document.body.classList.remove("is-page-account");
  }
  captureOverlayFocus("settings");
  syncSettingsControlsUI();
  setSettingsModalTab(initialTab);
  const modal = document.getElementById("settings-modal");
  modal.classList.remove("hidden");
  document.body.style.overflow = asPage ? "" : "hidden";
  if (!asPage) pushOverlayHistory("settings");
  // Always start Settings from the very top
  const resetScroll = () => {
    if (asPage) window.scrollTo({ top: 0, behavior: "instant" });
    modal.scrollTop = 0;
    modal.querySelectorAll(".modal-card, .settings-card, .settings-scroll, .auth-content-pad").forEach((el) => {
      el.scrollTop = 0;
    });
  };
  resetScroll();
  requestAnimationFrame(resetScroll);
  if (!asPage) focusInitialOverlayElement(modal, "#close-settings-btn");
  if (typeof updateSlidingNavIndicators === "function") updateSlidingNavIndicators();
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

function closeSettingsModal({ fromPopstate = false } = {}) {
  const modal = document.getElementById("settings-modal");
  if (modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  document.body.classList.remove("is-page-account");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  if (!fromPopstate) popOverlayHistory("settings", fromPopstate);
  restoreOverlayFocus("settings", document.getElementById("settings-btn"));
  if (typeof updateSlidingNavIndicators === "function") updateSlidingNavIndicators();
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

function renderRecipeModal() {
  const wikiPrev = window.__wikiPreviewRecipe || null;
  const isWikiView = Boolean(wikiPrev && wikiPrev.id === state.openRecipeId);
  const commPost = typeof communityState !== "undefined" ? communityState.openPost : null;
  const isCommunityView = Boolean(!isWikiView && commPost && commPost.id === state.openRecipeId);
  const recipe = isWikiView
    ? wikiPrev
    : isCommunityView
    ? commPost
    : state.recipes.find((r) => r.id === state.openRecipeId);
  if (!recipe) return;

  const isAuthor = isCommunityView && authState.user && recipe.authorUid === authState.user.uid;
  const isAdminUser = Boolean(authState.isAdmin);
  const isLiked = isCommunityView && communityState.likedIds.has(recipe.id);
  const alreadyShared =
    !isCommunityView &&
    authState.user &&
    typeof communityState !== "undefined" &&
    communityState.posts.some((p) => p.postId === `${authState.user.uid}_${recipe.id}`);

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
    .map((ing) => {
      const metricQty = formatMetricQuantity(ing.amount, ing.unit, scaleFactor);
      return `
        <li class="ingredient-item">
          <span class="ing-dot" aria-hidden="true"></span>
          <span>
            <strong class="ing-amount">${escapeHtml(metricQty)}</strong>
            ${escapeHtml(trDish(ing.name))}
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
        <p class="step-text">${escapeHtml(trDish(step.text))}</p>
        ${
          step.tip
            ? `<div class="step-tip"><strong>Chef Tip:</strong> ${escapeHtml(trDish(step.tip))}</div>`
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
      <div class="modal-action-bar" role="toolbar" aria-label="Recipe actions">
        ${
          isWikiView
            ? `
          <button type="button" id="wiki-save-open-btn" class="modal-dock-btn is-primary" title="Add to Cookbook">
            ${ICONS.bookmark}<span>Save</span>
          </button>
          <button type="button" id="yt-open-recipe-btn" class="modal-dock-btn" title="Watch YouTube tutorial">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Video</span>
          </button>
          <button type="button" id="share-open-recipe-btn" class="modal-dock-btn" title="Share Recipe">
            ${ICONS.share}<span>Share</span>
          </button>
        `
            : isCommunityView
            ? `
          <button type="button" id="comm-save-open-btn" class="modal-dock-btn is-primary" title="Save to My Cookbook">
            ${ICONS.bookmark}<span>Save</span>
          </button>
          <button type="button" id="comm-like-open-btn" class="modal-dock-btn ${isLiked ? "is-liked" : ""}" title="Like dish">
            ${isLiked ? ICONS.heartFilled : ICONS.heartOutline}<span>${recipe.likesCount || 0}</span>
          </button>
          <button type="button" id="yt-open-recipe-btn" class="modal-dock-btn" title="Watch YouTube tutorial">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Video</span>
          </button>
          <button type="button" id="share-open-recipe-btn" class="modal-dock-btn" title="Share Recipe">
            ${ICONS.share}<span>Share</span>
          </button>
          ${
            isAdminUser
              ? `<button type="button" id="comm-pin-open-btn" class="modal-dock-btn" title="${recipe.isFeatured ? "Unpin Featured" : "Pin Featured"}">
                  ${ICONS.pin}<span>${recipe.isFeatured ? "Unpin" : "Pin"}</span>
                </button>`
              : ""
          }
          ${
            isAuthor || isAdminUser
              ? `<button type="button" id="comm-edit-open-btn" class="modal-dock-btn" title="Edit Post">
                  ${ICONS.edit}<span>Edit</span>
                </button>
                <button type="button" id="comm-delete-open-btn" class="modal-dock-btn is-danger" data-confirm="false" title="Remove Post">
                  ${ICONS.trash}<span>Delete</span>
                </button>`
              : `<button type="button" id="comm-report-open-btn" class="modal-dock-btn" title="Report Post">
                  ${ICONS.flag}<span>Report</span>
                </button>`
          }
        `
            : `
          <button type="button" id="share-open-recipe-btn" class="modal-dock-btn" title="Share Recipe">
            ${ICONS.share}<span>Share</span>
          </button>
          <button type="button" id="yt-open-recipe-btn" class="modal-dock-btn" title="Watch YouTube tutorial">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>Video</span>
          </button>
          <button type="button" id="publish-community-btn" class="modal-dock-btn" title="${alreadyShared ? "Update on Community" : "Share to Community"}">
            ${ICONS.globe}<span>${alreadyShared ? "Update" : "Post"}</span>
          </button>
          <button type="button" id="edit-open-recipe-btn" class="modal-dock-btn" title="Edit Recipe">
            ${ICONS.edit}<span>Edit</span>
          </button>
          <button type="button" id="delete-open-recipe-btn" class="modal-dock-btn is-danger" data-confirm="false" title="Delete Recipe">
            ${ICONS.trash}<span>Delete</span>
          </button>
        `
        }
      </div>

      <div class="modal-header-top">
        ${tagsHtml}
        ${
          isCommunityView
            ? (() => {
                const aName = recipe.authorName || "FireRecipe Chef";
                const aInit = aName.slice(0, 2).toUpperCase();
                const aAv = recipe.authorPhotoURL
                  ? `<img class="community-author-avatar" src="${escapeHtml(recipe.authorPhotoURL)}" alt="" />`
                  : `<span class="community-author-avatar">${escapeHtml(aInit)}</span>`;
                return `<button type="button" class="community-author-badge" data-open-chef-uid="${escapeHtml(recipe.authorUid || "")}" data-open-chef-name="${escapeHtml(aName)}" data-open-chef-photo="${escapeHtml(recipe.authorPhotoURL || "")}">${aAv}<span>by ${escapeHtml(aName)}</span></button>`;
              })()
            : `<span class="metric-chip">Metric (g / kg / ml)</span>`
        }
      </div>

      <h2 id="modal-recipe-title" class="modal-title">${escapeHtml(trDish(recipe.title))}</h2>
      <p class="modal-desc">${escapeHtml(trDish(recipe.description || ""))}</p>

      <div class="stats-strip">
        <div class="stat-box">
          <span class="stat-label">Prep</span>
          <span class="stat-value">${recipe.prepMinutes || 0}m</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Cook</span>
          <span class="stat-value">${recipe.cookMinutes || 0}m</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Total</span>
          <span class="stat-value">${totalMins}m</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Servings</span>
          <div class="scaler-controls">
            <button type="button" class="scale-btn" data-scale="-1" aria-label="Decrease servings">−</button>
            <span class="stat-value">${currentServings}</span>
            <button type="button" class="scale-btn" data-scale="1" aria-label="Increase servings">＋</button>
            ${
              isScaled
                ? `<button type="button" class="scale-reset" data-scale="reset">↺</button>`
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
          <ul class="ingredient-list ingredient-list-clean">${ingredientsHtml}</ul>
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

function closeIngredientPortal() {
  const portal = document.getElementById("editor-autocomplete-portal");
  if (portal) portal.classList.add("hidden");
  activeIngredientInput = null;
}

function positionIngredientPortal() {
  const portal = document.getElementById("editor-autocomplete-portal");
  const editorCard = document.querySelector("#editor-modal .editor-card");
  if (!portal || portal.classList.contains("hidden") || !activeIngredientInput || !activeIngredientInput.isConnected) {
    return;
  }

  const rect = activeIngredientInput.getBoundingClientRect();
  if (editorCard) {
    const cardRect = editorCard.getBoundingClientRect();
    if (rect.bottom < cardRect.top + 8 || rect.top > cardRect.bottom - 8) {
      closeIngredientPortal();
      return;
    }
  }

  const width = Math.max(rect.width, Math.min(340, window.innerWidth - 24));
  const left = Math.min(Math.max(12, rect.right - width), window.innerWidth - width - 12);
  portal.style.width = `${Math.round(width)}px`;
  portal.style.left = `${Math.round(left)}px`;

  const spaceBelow = window.innerHeight - rect.bottom;
  if (spaceBelow < 220 && rect.top > 240) {
    portal.style.top = "auto";
    portal.style.bottom = `${Math.round(window.innerHeight - rect.top + 6)}px`;
    portal.style.maxHeight = `${Math.min(260, Math.round(rect.top - 16))}px`;
  } else {
    portal.style.bottom = "auto";
    portal.style.top = `${Math.round(rect.bottom + 6)}px`;
    portal.style.maxHeight = `${Math.min(260, Math.round(window.innerHeight - rect.bottom - 16))}px`;
  }
}

function openIngredientPortal(inputEl) {
  const portal = document.getElementById("editor-autocomplete-portal");
  if (!portal || !inputEl) return;
  activeIngredientInput = inputEl;

  const q = inputEl.value.trim().toLowerCase();
  const matches = globalIngredientCatalog
    .filter((item) => !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
    .slice(0, 8);

  if (matches.length === 0) {
    portal.innerHTML = `<div class="smart-status-row">Custom ingredient "${escapeHtml(inputEl.value.trim())}" — press Tab or keep typing</div>`;
  } else {
    portal.innerHTML = matches
      .map(
        (item) => `
        <button type="button" class="smart-item" data-pick-ing="${escapeHtml(item.name)}" role="option">
          <span class="smart-item-info">
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(item.category)}${item.kcal != null ? ` • ${item.kcal} kcal / 100g` : ""}</small>
          </span>
          ${item.protein != null ? `<span class="smart-item-pill">${item.protein}g pro</span>` : ""}
        </button>
      `
      )
      .join("");
  }

  portal.classList.remove("hidden");
  positionIngredientPortal();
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
    </div>
    <button type="button" class="remove-row-btn" data-remove-row aria-label="Remove ingredient" title="Remove">${ICONS.close}</button>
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
      <input type="number" min="0" max="600" class="glass-input step-timer-input" placeholder="Mins" value="${step.timerMinutes > 0 ? escapeHtml(step.timerMinutes) : ""}" aria-label="Optional timer in minutes" />
      <button type="button" class="remove-row-btn" data-remove-row aria-label="Remove step" title="Remove">${ICONS.close}</button>
    </div>
    <textarea class="glass-input glass-textarea step-text-input" rows="2" placeholder="Describe this cooking step clearly...">${escapeHtml(step.text || "")}</textarea>
    <input type="text" class="glass-input step-tip-input" placeholder="Optional chef tip..." value="${escapeHtml(step.tip || "")}" aria-label="Optional chef tip" />
  `;
  return row;
}

function openEditorModal(recipeToEdit = null, { asPage = false } = {}) {
  // Lazy-load global ingredients catalog on first Editor open (saves startup network & CPU!)
  if (!window.__ingredientsCatalogLoaded) {
    window.__ingredientsCatalogLoaded = true;
    loadGlobalIngredientsCatalog();
  }
  closeViewDropdown();
  closeLibraryDropdown();
  if (asPage && !recipeToEdit) {
    closeSettingsModal({ fromPopstate: true });
    document.body.classList.add("is-page-new");
    document.body.classList.remove("is-page-account");
  } else {
    document.body.classList.remove("is-page-new");
  }
  isTransitioningOverlay = true;
  const handedOffFromRecipe = Boolean(state.openRecipeId);
  if (handedOffFromRecipe) {
    overlayOpenerFocus.editor = overlayOpenerFocus.recipe || document.getElementById("add-recipe-btn");
  } else {
    captureOverlayFocus("editor");
  }
  closeRecipeModal({ skipHistory: true, restoreFocus: false });

  const titleEl = document.getElementById("editor-modal-title");
  const errorEl = document.getElementById("editor-error-msg");
  errorEl.classList.add("hidden");
  closeDishSuggestions();
  closeIngredientPortal();

  const isEdit = Boolean(recipeToEdit);
  if (typeof setEditorPage === "function") setEditorPage(0);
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

  const isInlinePage = Boolean(asPage && !recipeToEdit);
  const modal = document.getElementById("editor-modal");
  modal.classList.remove("hidden");
  document.body.style.overflow = isInlinePage ? "" : "hidden";
  if (isInlinePage) {
    window.scrollTo({ top: 0, behavior: "instant" });
  } else {
    pushOverlayHistory("editor", handedOffFromRecipe);
  }
  setTimeout(() => {
    isTransitioningOverlay = false;
  }, 0);
  if (!isInlinePage) focusInitialOverlayElement(modal, "#recipe-title-input");
  if (typeof updateSlidingNavIndicators === "function") updateSlidingNavIndicators();
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

function closeEditorModal({ fromPopstate = false } = {}) {
  const modal = document.getElementById("editor-modal");
  if (modal.classList.contains("hidden")) return;
  closeDishSuggestions();
  closeLibraryDropdown();
  closeIngredientPortal();
  modal.classList.add("hidden");
  document.body.classList.remove("is-page-new");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  if (!fromPopstate) popOverlayHistory("editor", fromPopstate);
  restoreOverlayFocus("editor", document.getElementById("add-recipe-btn"));
  if (typeof updateSlidingNavIndicators === "function") updateSlidingNavIndicators();
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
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
  // Block duplicate auto-filled dish saves for personal cookbook ONLY (never block Admin Classics or Community edits!)
  if (!existing && state.editorIsAutoFilled && editorContext.mode !== "starter" && editorContext.mode !== "community") {
    const normTitle = String(title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const dup = state.recipes.find(
      (r) => String(r.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() === normTitle
    );
    if (dup) {
      closeEditorModal();
      setTimeout(() => openRecipeModal(dup.id), 180);
      showToast(`"${dup.title}" is already saved — opened your existing copy!`);
      return;
    }
  }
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
    steps,
    sourceOrigin: existing
      ? existing.sourceOrigin || (existing.isAutoFilled ? "library" : "personal")
      : state.editorSourceOrigin || "personal",
    isAutoFilled: existing
      ? Boolean(existing.isAutoFilled || existing.sourceOrigin === "library")
      : Boolean(state.editorIsAutoFilled),
    sourceLibrary: existing
      ? existing.sourceLibrary || ""
      : state.editorSourceLibrary || ""
  };
  // Reset editor provenance flags after building payload
  state.editorSourceOrigin = "personal";
  state.editorIsAutoFilled = false;
  state.editorSourceLibrary = "";

  if (editorContext.mode === "community" && editorContext.targetId) {
    handleCommunityEditorSave(editorContext.targetId, recipePayload);
    return;
  }
  if (editorContext.mode === "starter") {
    handleStarterEditorSave(editorContext.targetId || recipePayload.id, recipePayload);
    return;
  }

  if (existing) {
    const idx = state.recipes.findIndex((r) => r.id === existing.id);
    state.recipes[idx] = recipePayload;
    delete state.customServings[existing.id];
    const activeCookSession = cookState.sessions.find((s) => s.recipeId === existing.id);
    if (activeCookSession) {
      activeCookSession.recipe = recipePayload;
      if (activeCookSession.stepIndex > recipePayload.steps.length) {
        activeCookSession.stepIndex = Math.max(-1, recipePayload.steps.length - 1);
      }
      renderCookSessionTabs();
      if (!document.getElementById("cook-mode-overlay").classList.contains("hidden")) {
        renderCookMode();
      }
      updateDockCookBadge();
    }
  } else {
    state.recipes.unshift(recipePayload);
  }

  if (!saveRecipes()) return;
  if (typeof syncRecipeUpsertToCloud === "function") syncRecipeUpsertToCloud(recipePayload);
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
  if (typeof syncRecipeDeleteToCloud === "function") syncRecipeDeleteToCloud(recipeId);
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
        .map((s) => {
          const mins = Number(s.timerMinutes) || 0;
          return `<li>${escapeHtml(s.text)}${mins > 0 ? ` <em>(${mins} min)</em>` : ""}</li>`;
        })
        .join("");
      const n = r.nutrition;
      const nutriLine = n
        ? `<p class="nutri"><strong>Nutrition / serving:</strong> ${Number(n.kcal) || 0} kcal · Protein ${Number(n.protein) || 0}g · Fat ${Number(n.fat) || 0}g · Carbs ${Number(n.carbs) || 0}g · Sugar ${Number(n.sugar) || 0}g</p>`
        : "";
      return `
        <article class="pdf-dish">
          <h2>${escapeHtml(r.title)}</h2>
          <p class="meta">${escapeHtml(r.category || "Dish")} · Prep ${Number(r.prepMinutes) || 0}m · Cook ${Number(r.cookMinutes) || 0}m · ${Number(r.servings) || 1} servings</p>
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
      if (typeof syncBatchRecipesToCloud === "function") syncBatchRecipesToCloud(state.recipes);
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
  if (typeof syncBatchRecipesToCloud === "function") syncBatchRecipesToCloud(state.recipes);
  renderRecipeGrid();
  updateBackupStats();
  showToast(`Restored ${restored} starter ${restored === 1 ? "dish" : "dishes"}!`);
}

/* ---------------------------------------------------------
   11. RETRO COZY KITCHEN RADIO (Ad-Free 24/7 Live MP3 Streams!)
   Zero YouTube ads — direct Icecast/MP3 audio + real Web Audio fallback.
   --------------------------------------------------------- */
const radioState = {
  idx: 0,
  playing: false,
  volume: 65,
  audioEl: null,
  vizRaf: null,
  status: "idle", // "idle" | "connecting" | "live" | "hearth"
  triedFallback: false,
  hearthMode: false
};

const hearthAudio = {
  ctx: null,
  masterGain: null,
  crackleTimer: null,
  active: false
};

function startHearthAudio() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!hearthAudio.ctx) hearthAudio.ctx = new AudioCtx();
    if (hearthAudio.ctx.state === "suspended") hearthAudio.ctx.resume();

    if (hearthAudio.active) {
      setHearthVolume(radioState.volume);
      return true;
    }

    const ctx = hearthAudio.ctx;
    const masterGain = ctx.createGain();
    masterGain.gain.value = (radioState.volume / 100) * 0.42;
    masterGain.connect(ctx.destination);
    hearthAudio.masterGain = masterGain;

    // Warm filtered brown-noise fire bed
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.2;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 280;

    whiteNoise.connect(lowpass);
    lowpass.connect(masterGain);
    whiteNoise.start();
    hearthAudio.sourceNode = whiteNoise;
    hearthAudio.active = true;

    // Gentle randomized cozy crackles
    hearthAudio.crackleTimer = setInterval(() => {
      if (!hearthAudio.active || !hearthAudio.ctx) return;
      if (Math.random() > 0.52) return;
      const now = hearthAudio.ctx.currentTime;
      const popBuf = hearthAudio.ctx.createBuffer(1, Math.floor(hearthAudio.ctx.sampleRate * 0.03), hearthAudio.ctx.sampleRate);
      const data = popBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.22));
      }
      const src = hearthAudio.ctx.createBufferSource();
      src.buffer = popBuf;
      const bp = hearthAudio.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1600 + Math.random() * 1800;
      const g = hearthAudio.ctx.createGain();
      g.gain.value = 0.08 + Math.random() * 0.14;
      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(now);
    }, 240);

    return true;
  } catch (_) {
    return false;
  }
}

function stopHearthAudio() {
  hearthAudio.active = false;
  clearInterval(hearthAudio.crackleTimer);
  hearthAudio.crackleTimer = null;
  if (hearthAudio.sourceNode) {
    try {
      hearthAudio.sourceNode.stop();
      hearthAudio.sourceNode.disconnect();
    } catch (_) {}
    hearthAudio.sourceNode = null;
  }
}

function setHearthVolume(vol) {
  if (hearthAudio.masterGain && hearthAudio.ctx) {
    hearthAudio.masterGain.gain.setTargetAtTime((vol / 100) * 0.42, hearthAudio.ctx.currentTime, 0.04);
  }
}

function activateHearthFallback(reasonToast = null) {
  const audio = radioState.audioEl;
  if (audio) audio.pause();
  radioState.hearthMode = true;
  radioState.playing = startHearthAudio();
  radioState.status = radioState.playing ? "hearth" : "idle";
  syncRadioUI();
  startRadioVisualizer();
  if (reasonToast) showToast(reasonToast);
}

function getRadioAudio() {
  if (!radioState.audioEl) {
    radioState.audioEl = document.getElementById("radio-audio-el");
    if (radioState.audioEl) {
      radioState.audioEl.volume = radioState.volume / 100;
      radioState.audioEl.addEventListener("loadstart", () => {
        if (radioState.playing && !radioState.hearthMode) {
          radioState.status = "connecting";
          syncRadioUI();
        }
      });
      radioState.audioEl.addEventListener("playing", () => {
        if (!radioState.hearthMode) {
          radioState.playing = true;
          radioState.status = "live";
          syncRadioUI();
          startRadioVisualizer();
        }
      });
      radioState.audioEl.addEventListener("error", () => {
        if (!radioState.playing || radioState.hearthMode) return;
        const st = RADIO_STATIONS[radioState.idx];
        if (!radioState.triedFallback && st.fallbackUrl) {
          radioState.triedFallback = true;
          radioState.status = "connecting";
          syncRadioUI();
          radioState.audioEl.src = st.fallbackUrl;
          radioState.audioEl.play().catch(() => {
            activateHearthFallback("Stream offline — Cozy Hearth Ambiance active");
          });
        } else {
          activateHearthFallback("Stream offline — Cozy Hearth Ambiance active");
        }
      });
    }
  }
  return radioState.audioEl;
}

function renderRadioPresets() {
  const container = document.getElementById("radio-station-list");
  if (!container) return;
  const ytPanel = document.getElementById("radio-youtube-panel");
  const ytOpen = Boolean(ytPanel && !ytPanel.classList.contains("hidden"));
  const stationBtns = RADIO_STATIONS.map(
    (st, i) => `
    <button type="button" class="radio-preset-btn ${!ytOpen && !radioState.hearthMode && i === radioState.idx ? "active" : ""}" data-radio-station="${i}">
      <span>${escapeHtml(st.name)}</span>
      <span>${escapeHtml(st.freq)}</span>
    </button>
  `
  ).join("");
  const ytBtn = `
    <button type="button" class="radio-preset-btn ${ytOpen ? "active" : ""}" data-radio-yt-toggle="true">
      <span>YouTube</span>
      <span>Search</span>
    </button>
  `;
  container.innerHTML = stationBtns + ytBtn;
}

function syncRadioUI() {
  const st = RADIO_STATIONS[radioState.idx];
  const subEl = document.getElementById("radio-station-sub");
  document.getElementById("radio-mini-freq").textContent = radioState.hearthMode ? "FIRE" : st.freq;
  document.getElementById("radio-station-name").textContent = radioState.hearthMode ? "Hearth Crackling" : st.name;
  document.getElementById("radio-needle").style.left = radioState.hearthMode ? "50%" : `${st.needle}%`;

  if (subEl) {
    subEl.classList.remove("is-connecting", "is-hearth");
    if (radioState.hearthMode && radioState.playing) {
      subEl.textContent = "Cozy Web Audio Fire Ambiance";
      subEl.classList.add("is-hearth");
    } else if (radioState.status === "connecting" && radioState.playing) {
      subEl.textContent = `Connecting... • CH ${radioState.idx + 1}`;
      subEl.classList.add("is-connecting");
    } else {
      subEl.textContent = st.sub;
    }
  }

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
  const audio = getRadioAudio();
  const st = RADIO_STATIONS[radioState.idx];

  if (radioState.playing) {
    if (audio) audio.pause();
    stopHearthAudio();
    radioState.playing = false;
    radioState.status = "idle";
    syncRadioUI();
    startRadioVisualizer();
    return;
  }

  if (radioState.hearthMode) {
    radioState.playing = startHearthAudio();
    radioState.status = radioState.playing ? "hearth" : "idle";
    syncRadioUI();
    startRadioVisualizer();
    return;
  }

  if (!audio) return;
  radioState.triedFallback = false;
  if (!audio.src || (audio.src !== st.url && audio.src !== st.fallbackUrl)) {
    audio.src = st.url;
  }
  audio.volume = radioState.volume / 100;
  radioState.playing = true;
  radioState.status = "connecting";
  syncRadioUI();
  startRadioVisualizer();

  audio.play().catch((err) => {
    if (err && err.name === "NotAllowedError") {
      radioState.playing = false;
      radioState.status = "idle";
      syncRadioUI();
      startRadioVisualizer();
      showToast("Tap play again to start live audio");
    } else if (!radioState.triedFallback && st.fallbackUrl) {
      radioState.triedFallback = true;
      audio.src = st.fallbackUrl;
      audio.play().catch(() => activateHearthFallback("Stream offline — Cozy Hearth Ambiance active"));
    } else {
      activateHearthFallback("Stream offline — Cozy Hearth Ambiance active");
    }
  });
}

function tuneRadioStation(newIdx) {
  const audio = getRadioAudio();
  stopHearthAudio();
  radioState.hearthMode = false;
  radioState.triedFallback = false;
  radioState.idx = (newIdx + RADIO_STATIONS.length) % RADIO_STATIONS.length;
  const st = RADIO_STATIONS[radioState.idx];
  radioState.playing = true;
  radioState.status = "connecting";
  syncRadioUI();
  startRadioVisualizer();

  if (audio) {
    audio.src = st.url;
    audio.volume = radioState.volume / 100;
    audio.play().catch((err) => {
      if (err && err.name === "NotAllowedError") {
        radioState.playing = false;
        radioState.status = "idle";
        syncRadioUI();
        startRadioVisualizer();
        showToast("Tap play to start live stream");
      } else if (!radioState.triedFallback && st.fallbackUrl) {
        radioState.triedFallback = true;
        audio.src = st.fallbackUrl;
        audio.play().catch(() => activateHearthFallback("Stream offline — Cozy Hearth Ambiance active"));
      } else {
        activateHearthFallback("Stream offline — Cozy Hearth Ambiance active");
      }
    });
  }
  showToast(`${st.freq} FM — ${st.name}`);
}

const radioVizBars = Array.from({ length: 24 }, () => 4);

function startRadioVisualizer() {
  const canvas = document.getElementById("radio-visualizer");
  const expanded = document.getElementById("radio-expanded");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const bars = radioVizBars.length;

  let lastVizFrame = 0;
  function draw(now = 0) {
    if (now - lastVizFrame < 55) {
      const isExpanded = Boolean(expanded && !expanded.classList.contains("hidden"));
      if (radioState.playing && isExpanded && !document.hidden) {
        radioState.vizRaf = requestAnimationFrame(draw);
      }
      return;
    }
    lastVizFrame = now;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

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
        : 3 + Math.sin(0.6 + i * 0.5) * 1.2;

      radioVizBars[i] = radioState.playing
        ? radioVizBars[i] + (target - radioVizBars[i]) * 0.22
        : target;
      const bh = Math.max(2, Math.min(h - 6, radioVizBars[i]));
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

    const isExpanded = Boolean(expanded && !expanded.classList.contains("hidden"));
    if (radioState.playing && isExpanded && !document.hidden) {
      radioState.vizRaf = requestAnimationFrame(draw);
    } else {
      radioState.vizRaf = null;
    }
  }
  cancelAnimationFrame(radioState.vizRaf);
  radioState.vizRaf = requestAnimationFrame(draw);
}

function closeRadioExpanded({ restoreFocus = false } = {}) {
  const miniBtn = document.getElementById("radio-mini-btn");
  const expanded = document.getElementById("radio-expanded");
  const aside = document.getElementById("cozy-radio");
  if (!expanded || expanded.classList.contains("hidden")) return;
  expanded.classList.add("hidden");
  if (aside) aside.classList.add("collapsed");
  if (miniBtn) miniBtn.classList.remove("hidden");
  cancelAnimationFrame(radioState.vizRaf);
  radioState.vizRaf = null;
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
  if (restoreFocus && miniBtn) {
    try {
      miniBtn.focus({ preventScroll: true });
    } catch (_) {}
  }
}

function initCozyRadio() {
  syncRadioUI();
  startRadioVisualizer();

  const miniBtn = document.getElementById("radio-mini-btn");
  const expanded = document.getElementById("radio-expanded");
  const aside = document.getElementById("cozy-radio");
  const collapseBtn = document.getElementById("radio-collapse-btn");

  miniBtn.addEventListener("click", () => {
    if (typeof closeWorldChatPopover === "function") closeWorldChatPopover();
    if (aside) aside.classList.remove("collapsed");
    miniBtn.classList.add("hidden");
    expanded.classList.remove("hidden");
    if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
    startRadioVisualizer();
    focusInitialOverlayElement(expanded, "#radio-collapse-btn");
  });

  collapseBtn.addEventListener("click", () => {
    closeRadioExpanded({ restoreFocus: true });
  });

  document.getElementById("radio-play-btn").addEventListener("click", toggleRadioPlayback);
  document.getElementById("radio-prev-btn").addEventListener("click", () => tuneRadioStation(radioState.idx - 1));
  document.getElementById("radio-next-btn").addEventListener("click", () => tuneRadioStation(radioState.idx + 1));

  document.getElementById("radio-volume-slider").addEventListener("input", (e) => {
    radioState.volume = Number(e.target.value);
    const audio = getRadioAudio();
    if (audio) audio.volume = radioState.volume / 100;
    setHearthVolume(radioState.volume);
  });

  document.getElementById("radio-station-list").addEventListener("click", (e) => {
    const ytBtn = e.target.closest("[data-radio-yt-toggle]");
    if (ytBtn) {
      toggleRadioYoutubePanel();
      return;
    }
    const btn = e.target.closest("[data-radio-station]");
    if (!btn) return;
    stopRadioYoutubePlayer();
    document.getElementById("radio-youtube-panel")?.classList.add("hidden");
    tuneRadioStation(Number(btn.dataset.radioStation));
  });

  setupRadioYoutubeEvents();
}

/* ---------------------------------------------------------
   11B. MULTI-DISH COOKING ASSISTANT HUB
   Each ongoing dish has its OWN independent prep checklist,
   step progress, and scoped timers! Runs seamlessly in background.
   --------------------------------------------------------- */
const cookState = {
  sessions: [], // { recipeId, recipe, stepIndex, prepChecked: Set, timers: [] }
  activeRecipeId: null,
  tickInterval: null,
  darkMode: false,
  speaking: false
};

function getActiveSession() {
  return cookState.sessions.find((s) => s.recipeId === cookState.activeRecipeId) || null;
}

function getCookStorageKey() {
  const uid = typeof authState !== "undefined" && authState.user?.uid ? authState.user.uid : "guest";
  return `fireRecipe_cookState_v1_${uid}`;
}

function saveCookState() {
  try {
    const payload = {
      activeRecipeId: cookState.activeRecipeId,
      sessions: cookState.sessions.map((s) => ({
        recipeId: s.recipeId,
        recipe: s.recipe,
        stepIndex: s.stepIndex,
        prepChecked: Array.from(s.prepChecked || []),
        timers: (s.timers || []).map((t) => ({
          id: t.id,
          label: t.label,
          totalSec: t.totalSec,
          remainingSec: t.remainingSec,
          endAt: t.running && !t.done ? (t.endAt || Date.now() + t.remainingSec * 1000) : null,
          running: Boolean(t.running),
          done: Boolean(t.done),
          acknowledged: Boolean(t.acknowledged)
        }))
      })),
      savedAt: Date.now()
    };
    localStorage.setItem(getCookStorageKey(), JSON.stringify(payload));
  } catch (_) {}
}

function reconcileCookTimerTimestamps({ triggerAlerts = true } = {}) {
  const now = Date.now();
  let newlyDone = false;
  let anyRunning = false;

  cookState.sessions.forEach((sess) => {
    (sess.timers || []).forEach((t) => {
      if (t.running && !t.done && t.endAt) {
        const left = Math.max(0, Math.ceil((t.endAt - now) / 1000));
        t.remainingSec = left;
        if (left === 0) {
          t.running = false;
          t.endAt = null;
          t.done = true;
          t.acknowledged = false;
          newlyDone = true;
          if (triggerAlerts) {
            sendTimerDoneNotification(sess.recipe.title, t.label);
            showToast(`${sess.recipe.title}: ${t.label} done!`);
          }
        } else {
          anyRunning = true;
        }
      }
    });
  });

  if (anyRunning) ensureCookTimerLoop();
  if (newlyDone) saveCookState();
  syncAlarmLoopAndOverlay();
  updateDockCookBadge();
}

function restoreCookState() {
  try {
    const raw = localStorage.getItem(getCookStorageKey());
    if (!raw) {
      cookState.sessions = [];
      cookState.activeRecipeId = null;
      updateDockCookBadge();
      syncAlarmLoopAndOverlay();
      return;
    }
    const parsed = JSON.parse(raw);
    const sessions = Array.isArray(parsed?.sessions) ? parsed.sessions : [];
    cookState.sessions = sessions
      .filter((s) => s && s.recipe && s.recipeId)
      .map((s) => ({
        recipeId: s.recipeId,
        recipe: s.recipe,
        stepIndex: typeof s.stepIndex === "number" ? s.stepIndex : -1,
        prepChecked: new Set(Array.isArray(s.prepChecked) ? s.prepChecked : []),
        timers: Array.isArray(s.timers) ? s.timers : []
      }));
    cookState.activeRecipeId = parsed?.activeRecipeId || (cookState.sessions[0]?.recipeId ?? null);
    reconcileCookTimerTimestamps({ triggerAlerts: true });
    renderCookSessionTabs();
    renderCookDoneBanner();
    renderCookTimersBar();
  } catch (_) {}
}

function updateDockCookBadge() {
  const totalSessions = cookState.sessions.length;
  const unackDoneCount = cookState.sessions.reduce(
    (sum, s) => sum + s.timers.filter((t) => t.done && !t.acknowledged).length,
    0
  );
  const totalRunning = cookState.sessions.reduce(
    (sum, s) => sum + s.timers.filter((t) => t.running || t.done).length,
    0
  );
  const displayCount = totalRunning > 0 ? totalRunning : totalSessions;

  // Sync floating left Cook button (mirrors Radio on right!) + legacy fallback
  [
    { btn: document.getElementById("floating-cook-btn"), badge: document.getElementById("dock-cook-badge") },
    { btn: document.getElementById("dock-cook-btn"), badge: document.getElementById("dock-cook-badge") },
    { btn: document.getElementById("desktop-cook-btn"), badge: document.getElementById("desktop-cook-badge") }
  ].forEach(({ btn, badge }) => {
    if (!btn || !badge) return;
    btn.classList.toggle("has-done-timer", unackDoneCount > 0);
    if (displayCount > 0) {
      badge.textContent = String(displayCount);
      badge.classList.remove("hidden");
      btn.classList.add("has-active-cook");
    } else {
      badge.classList.add("hidden");
      btn.classList.remove("has-active-cook");
    }
  });
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

function renderCookDoneBanner() {
  const banner = document.getElementById("cook-done-banner");
  if (!banner) return;

  const alerts = [];
  cookState.sessions.forEach((sess) => {
    sess.timers.forEach((t) => {
      if (t.done && !t.acknowledged) {
        alerts.push({ session: sess, timer: t });
      }
    });
  });

  if (alerts.length === 0) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }

  banner.classList.remove("hidden");
  banner.innerHTML = alerts
    .map(
      ({ session, timer }) => `
      <div class="cook-done-banner-row" data-alert-recipe="${escapeHtml(session.recipeId)}" data-alert-timer="${escapeHtml(timer.id)}">
        <span class="cook-done-banner-text">Timer Done: ${escapeHtml(session.recipe.title)} — ${escapeHtml(timer.label)}</span>
        <div class="cook-done-banner-actions">
          <button type="button" class="timer-mini-btn" data-alert-action="plus2">+2m</button>
          <button type="button" class="timer-mini-btn" data-alert-action="dismiss">Dismiss</button>
        </div>
      </div>
    `
    )
    .join("");
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function requestTimerNotificationPermission() {
  if (!("Notification" in window)) {
    showToast("Browser notifications aren't supported here");
    return;
  }
  if (Notification.permission === "granted") {
    showToast("Timer alerts already enabled");
    return;
  }
  Notification.requestPermission().then((perm) => {
    showToast(perm === "granted" ? "Timer alerts enabled!" : "Timer alerts blocked in browser settings");
  });
}

function sendTimerDoneNotification(dishTitle, timerLabel) {
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      const n = new Notification(`FireRecipe Timer Done: ${dishTitle}`, {
        body: `${timerLabel} has finished — tap to check your dish!`,
        icon: "assets/logo-3d.svg?v=22",
        requireInteraction: true,
        tag: `firerecipe-timer-${dishTitle}-${timerLabel}`
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch (_) {}
  }
}

function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  cookState.speaking = false;
  const lbl = document.getElementById("cook-voice-label");
  const btn = document.getElementById("cook-voice-btn");
  if (lbl) lbl.textContent = "Read";
  if (btn) btn.classList.remove("is-active");
}

function speakCurrentCookStep() {
  const session = getActiveSession();
  if (!("speechSynthesis" in window) || !session) {
    showToast("Read-aloud voice isn't available here");
    return;
  }
  if (cookState.speaking) {
    stopSpeech();
    return;
  }

  const r = session.recipe;
  let textToRead = "";
  if (session.stepIndex === -1) {
    textToRead = `Prep checklist for ${r.title}. Gather ${r.ingredients.length} metric ingredients before starting step one.`;
  } else if (session.stepIndex < r.steps.length) {
    const st = r.steps[session.stepIndex];
    textToRead = `Step ${session.stepIndex + 1}. ${st.text}`;
    if (st.tip) textToRead += ` ... Chef tip: ${st.tip}`;
  } else {
    textToRead = `${r.title} is complete. Enjoy your meal!`;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(textToRead);
  const pickedVoice = typeof getPreferredNaturalVoice === "function" ? getPreferredNaturalVoice() : null;
  if (pickedVoice) {
    utter.voice = pickedVoice;
    utter.lang = pickedVoice.lang || (state.settings.lang === "vi" ? "vi-VN" : "en-US");
  }
  utter.rate = Number(state.settings.ttsRate) || 0.94;
  utter.pitch = 1.0;
  utter.onstart = () => {
    cookState.speaking = true;
    document.getElementById("cook-voice-label").textContent = "Stop";
    document.getElementById("cook-voice-btn").classList.add("is-active");
  };
  utter.onend = () => stopSpeech();
  utter.onerror = () => stopSpeech();
  window.speechSynthesis.speak(utter);
}

function ensureCookTimerLoop() {
  if (cookState.tickInterval) return;
  cookState.tickInterval = setInterval(() => {
    const now = Date.now();
    let anyChanged = false;
    let anyRunning = false;
    let newlyDone = false;

    cookState.sessions.forEach((sess) => {
      sess.timers.forEach((t) => {
        if (t.running && !t.done) {
          anyRunning = true;
          if (!t.endAt) t.endAt = now + t.remainingSec * 1000;
          const left = Math.max(0, Math.ceil((t.endAt - now) / 1000));
          if (left !== t.remainingSec) {
            t.remainingSec = left;
            anyChanged = true;
          }
          if (t.remainingSec === 0) {
            t.running = false;
            t.endAt = null;
            t.done = true;
            t.acknowledged = false;
            newlyDone = true;
            sendTimerDoneNotification(sess.recipe.title, t.label);
            showToast(`${sess.recipe.title}: ${t.label} done!`);
          }
        }
      });
    });

    if (newlyDone) {
      saveCookState();
      syncAlarmLoopAndOverlay();
    }
    if (anyChanged) {
      updateDockCookBadge();
      if (!document.getElementById("cook-mode-overlay").classList.contains("hidden")) {
        renderCookSessionTabs();
        renderCookDoneBanner();
        renderCookTimersBar();
      }
    }
    if (!anyRunning) {
      clearInterval(cookState.tickInterval);
      cookState.tickInterval = null;
      syncWakeLock();
    }
  }, 1000);
}

function addCookTimer(label, minutes) {
  const session = getActiveSession();
  if (!session) return;
  // Unlock Web Audio immediately on user gesture so alarm plays loudly later even without interaction!
  getAlarmAudioContext();
  const secs = Math.max(10, Math.round(minutes * 60));
  session.timers.push({
    id: `tm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    label,
    totalSec: secs,
    remainingSec: secs,
    endAt: Date.now() + secs * 1000,
    running: true,
    done: false,
    acknowledged: false
  });
  saveCookState();
  ensureCookTimerLoop();
  syncWakeLock();
  renderCookSessionTabs();
  renderCookDoneBanner();
  renderCookTimersBar();
  updateDockCookBadge();
  const timerToastLabel =
    minutes < 1
      ? `${Math.max(1, Math.round(minutes * 60))} sec`
      : minutes >= 60
      ? `${Math.round((minutes / 60) * 10) / 10} hr`
      : `${Math.round(minutes * 10) / 10} min`;
  showToast(`Timer set: ${timerToastLabel}`);
}

function renderCookSessionTabs() {
  const tabsEl = document.getElementById("cook-session-tabs");
  if (!tabsEl) return;

  if (cookState.sessions.length === 0) {
    tabsEl.classList.add("hidden");
    return;
  }

  tabsEl.classList.remove("hidden");
  tabsEl.innerHTML = cookState.sessions
    .map((s) => {
      const isAct = s.recipeId === cookState.activeRecipeId;
      const nextTimer = s.timers.find((t) => t.running || t.done);
      const shortName = s.recipe.title.length > 20 ? s.recipe.title.slice(0, 18) + "…" : s.recipe.title;
      return `
        <div class="cook-session-tab-group ${isAct ? "active" : ""}">
          <button
            type="button"
            class="cook-session-tab"
            role="tab"
            aria-selected="${isAct ? "true" : "false"}"
            data-switch-session="${escapeHtml(s.recipeId)}"
          >
            <span>${escapeHtml(shortName)}</span>
            ${nextTimer ? `<span class="tab-timer-dot">${nextTimer.done ? "DONE" : formatClock(nextTimer.remainingSec)}</span>` : ""}
          </button>
          <button
            type="button"
            class="tab-close-x"
            data-end-session="${escapeHtml(s.recipeId)}"
            title="Finish &amp; close dish"
            aria-label="Close ${escapeHtml(s.recipe.title)}"
          >✕</button>
        </div>
      `;
    })
    .join("");
}

function renderCookTimersBar() {
  const bar = document.getElementById("cook-timers-bar");
  const session = getActiveSession();
  if (!bar) return;

  if (!session || session.timers.length === 0) {
    bar.classList.add("hidden");
    bar.innerHTML = "";
    return;
  }

  bar.classList.remove("hidden");
  bar.innerHTML = session.timers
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

function openCookMode(recipe = null) {
  if (recipe) {
    let existing = cookState.sessions.find((s) => s.recipeId === recipe.id);
    if (!existing) {
      existing = {
        recipeId: recipe.id,
        recipe,
        stepIndex: -1,
        prepChecked: new Set(),
        timers: []
      };
      cookState.sessions.push(existing);
    } else {
      existing.recipe = recipe;
    }
    cookState.activeRecipeId = existing.recipeId;
    saveCookState();
  } else if (cookState.sessions.length > 0) {
    if (!getActiveSession()) cookState.activeRecipeId = cookState.sessions[0].recipeId;
  } else {
    showToast("Open any dish to start Cooking Assistant!");
    return;
  }

  isTransitioningOverlay = true;
  const handedOffFromRecipe = Boolean(state.openRecipeId);
  if (handedOffFromRecipe) {
    overlayOpenerFocus.cook = overlayOpenerFocus.recipe || document.getElementById("dock-cook-btn");
  } else {
    captureOverlayFocus("cook");
  }
  closeRecipeModal({ skipHistory: true, restoreFocus: false });

  const overlay = document.getElementById("cook-mode-overlay");
  overlay.classList.remove("hidden");
  const resolvedAppDark = document.documentElement.getAttribute("data-theme") === "dark";
  cookState.darkMode =
    state.settings.cookDarkMode === null || state.settings.cookDarkMode === undefined
      ? resolvedAppDark
      : Boolean(state.settings.cookDarkMode);
  overlay.classList.toggle("cook-dark", cookState.darkMode);
  document.getElementById("cook-dark-toggle-btn").classList.toggle("is-active", cookState.darkMode);
  document.body.style.overflow = "hidden";

  pushOverlayHistory("cook", handedOffFromRecipe);
  setTimeout(() => {
    isTransitioningOverlay = false;
  }, 0);

  applyAmbientFireSetting();
  syncWakeLock();
  updateDockCookBadge();
  renderCookSessionTabs();
  renderCookDoneBanner();
  renderCookMode();
  renderCookTimersBar();
  focusInitialOverlayElement(overlay, "#cook-close-btn");
}

// Minimize Cook Mode — keeps ALL dishes & timers running cleanly in the background!
function closeCookMode({ fromPopstate = false } = {}) {
  const overlay = document.getElementById("cook-mode-overlay");
  if (overlay.classList.contains("hidden")) return;
  stopSpeech();
  overlay.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  popOverlayHistory("cook", fromPopstate);
  restoreOverlayFocus("cook", document.getElementById("dock-cook-btn"));
  applyAmbientFireSetting();
  syncWakeLock();
  updateDockCookBadge();
}

function endCookSession(recipeId) {
  cookState.sessions = cookState.sessions.filter((s) => s.recipeId !== recipeId);
  if (cookState.activeRecipeId === recipeId) {
    cookState.activeRecipeId = cookState.sessions.length ? cookState.sessions[0].recipeId : null;
  }
  saveCookState();
  syncAlarmLoopAndOverlay();
  updateDockCookBadge();
  syncWakeLock();
  if (!cookState.activeRecipeId) {
    closeCookMode();
  } else {
    renderCookSessionTabs();
    renderCookDoneBanner();
    renderCookMode();
    renderCookTimersBar();
  }
}

function renderCookMode() {
  const session = getActiveSession();
  if (!session) return;
  const r = session.recipe;
  document.getElementById("cook-dish-title").textContent = r.title;

  const totalSteps = (r.steps || []).length;
  const idx = session.stepIndex;
  const phaseBadge = document.getElementById("cook-phase-badge");
  const progressFill = document.getElementById("cook-progress-fill");
  const body = document.getElementById("cook-mode-body");
  const footer = document.getElementById("cook-mode-footer");

  const currentServings = getEffectiveServings(r);
  const scaleFactor = currentServings / (r.servings || 1);

  if (idx === -1) {
    phaseBadge.textContent = "Prep";
    progressFill.style.width = "8%";

    const readyCount = session.prepChecked.size;
    const totalIng = (r.ingredients || []).length;
    const itemsHtml = (r.ingredients || [])
      .map((ing, i) => {
        const checked = session.prepChecked.has(i);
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
      <button type="button" class="glass-btn cook-nav-btn" data-cook-nav="minimize">Cookbook</button>
      <button type="button" class="glass-btn glass-btn-accent cook-nav-btn" data-cook-nav="next">
        ${ICONS.flame} <span>Begin Step 1</span>
      </button>
    `;
  } else if (idx < totalSteps) {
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

    const timerMins = step.timerMinutes || smartDetectTimerMinutes(step.text);
    const timerLabelText = timerMins >= 60 ? `${Math.round((timerMins / 60) * 10) / 10} hr` : `${timerMins} min`;
    const tipText = step.tip || generateChefTipForStep(step.text);

    body.innerHTML = `
      <div class="cook-stage-card liquid-glass">
        <div class="cook-step-meta">
          <span class="cook-step-kicker">Step ${idx + 1} of ${totalSteps}</span>
          <div class="cook-step-dots" aria-label="Jump to step">${dotsHtml}</div>
        </div>

        <p class="cook-big-text">${escapeHtml(step.text)}</p>

        <div class="cook-tip-card"><strong>Chef Tip:</strong> ${escapeHtml(tipText)}</div>

        <div class="cook-timer-launch-row">
          ${
            timerMins > 0
              ? `<button type="button" class="glass-btn glass-btn-accent" data-start-timer="${timerMins}" data-timer-label="Step ${idx + 1}">
                   ${ICONS.timer} <span>Start ${timerLabelText} Timer</span>
                 </button>`
              : ""
          }
          <button type="button" class="glass-btn cook-quick-timer" data-start-timer="1" data-timer-label="Step ${idx + 1}">+1m</button>
          <button type="button" class="glass-btn cook-quick-timer" data-start-timer="5" data-timer-label="Step ${idx + 1}">+5m</button>
          <button type="button" class="glass-btn cook-quick-timer" data-start-timer="15" data-timer-label="Step ${idx + 1}">+15m</button>
          <div class="cook-custom-timer-wrap">
            <input type="number" id="cook-custom-timer-input" class="cook-custom-timer-input" min="1" max="600" placeholder="Min" aria-label="Custom timer minutes" />
            <button type="button" id="cook-custom-timer-btn" class="glass-btn cook-custom-timer-set" data-timer-label="Step ${idx + 1}">Set</button>
          </div>
        </div>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="glass-btn cook-nav-btn" data-cook-nav="prev">
        ${idx === 0 ? "Prep Checklist" : "Previous"}
      </button>
      <button type="button" class="glass-btn glass-btn-accent cook-nav-btn" data-cook-nav="next">
        ${idx === totalSteps - 1 ? "Finish Dish" : "Next Step"}
      </button>
    `;

    if (state.settings.autoReadVoice) speakCurrentCookStep();
  } else {
    phaseBadge.textContent = "Done";
    progressFill.style.width = "100%";

    body.innerHTML = `
      <div class="cook-stage-card cook-done-card liquid-glass">
        <img src="assets/logo-3d.svg?v=40" alt="FireRecipe" class="cook-done-logo" />
        <h3>Dish Complete!</h3>
        <p class="cook-prep-sub"><strong>${escapeHtml(r.title)}</strong> is ready to plate and enjoy.</p>
        <div class="cook-timer-launch-row" style="justify-content:center;flex-wrap:wrap;gap:8px;">
          <button type="button" class="glass-btn glass-btn-accent" data-cook-action="victory-photo">Snap &amp; Share Victory</button>
          <button type="button" class="glass-btn" data-cook-action="share">${ICONS.share} <span>Share Recipe</span></button>
          <button type="button" class="glass-btn" data-cook-action="restart">Cook Again</button>
        </div>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="glass-btn cook-nav-btn" data-cook-nav="prev">Last Step</button>
      <button type="button" class="glass-btn glass-btn-accent cook-nav-btn" data-cook-action="finish-close">Finish Dish</button>
    `;

    if (state.settings.timerSound) playKitchenChime();
  }
}

/* ---------------------------------------------------------
   12. EVENT LISTENERS
   --------------------------------------------------------- */
function syncMobileSearchClearBtn() {
  const input = document.getElementById("mobile-search-input");
  const clearBtn = document.getElementById("clear-mobile-search-btn");
  if (!input || !clearBtn) return;
  clearBtn.classList.toggle("hidden", input.value.trim().length === 0);
}

function closeMobileSearchPopover({ restoreFocus = false } = {}) {
  const pop = document.getElementById("mobile-search-popover");
  if (!pop || pop.classList.contains("hidden")) return;
  pop.classList.add("hidden");
  document.getElementById("cozy-radio").classList.remove("hidden-by-search");
  if (restoreFocus) {
    restoreOverlayFocus("mobileSearch", document.getElementById("floating-search-btn"));
  }
}

let searchGridDebounceTimer = null;
function syncSearchInputs(value) {
  state.searchQuery = value;
  const desktopInput = document.getElementById("search-input");
  const mobileInput = document.getElementById("mobile-search-input");
  if (desktopInput && desktopInput.value !== value) desktopInput.value = value;
  if (mobileInput && mobileInput.value !== value) mobileInput.value = value;
  syncMobileSearchClearBtn();
  clearTimeout(searchGridDebounceTimer);
  searchGridDebounceTimer = setTimeout(() => {
    renderRecipeGrid();
  }, 120);
  if (typeof scheduleUnifiedSearch === "function") {
    scheduleUnifiedSearch(value);
  }
}

function setupEventListeners() {
  // Tap/Click anywhere on 3D Intro Screen to skip immediately
  document.getElementById("intro-splash").addEventListener("click", dismissIntroSplash);

  document.getElementById("brand-replay-btn").addEventListener("click", () => {
    window.location.reload();
  });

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
  document.getElementById("clear-mobile-search-btn").addEventListener("click", () => {
    syncSearchInputs("");
    document.getElementById("mobile-search-input").focus();
  });
  document.getElementById("close-mobile-search-btn").addEventListener("click", () => {
    closeMobileSearchPopover({ restoreFocus: true });
  });

  // Category Pills
  document.getElementById("category-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    renderCategories();
    if (state.activeCategory === "Community" && !communityState.loadedOnce && !communityState.loading) {
      loadCommunityFeed({ reset: true });
    }
    renderRecipeGrid();
  });

  // Single View Dropdown
  const viewBtn = document.getElementById("view-dropdown-btn");
  const viewMenu = document.getElementById("view-dropdown-menu");

  viewBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = viewMenu.classList.contains("hidden");
    viewMenu.classList.toggle("hidden", !isHidden);
    e.currentTarget.setAttribute("aria-expanded", String(isHidden));
    if (isHidden) {
      const activeItem = viewMenu.querySelector(".popover-item.active") || viewMenu.querySelector(".popover-item");
      if (activeItem) activeItem.focus({ preventScroll: true });
    }
  });

  viewBtn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (viewMenu.classList.contains("hidden")) {
        viewMenu.classList.remove("hidden");
        viewBtn.setAttribute("aria-expanded", "true");
      }
      const items = Array.from(viewMenu.querySelectorAll(".popover-item"));
      const target = e.key === "ArrowDown" ? items[0] : items[items.length - 1];
      if (target) target.focus({ preventScroll: true });
    }
  });

  viewMenu.addEventListener("keydown", (e) => {
    const items = Array.from(viewMenu.querySelectorAll(".popover-item"));
    const curIdx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = items[(curIdx + 1) % items.length];
      if (next) next.focus({ preventScroll: true });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = items[(curIdx - 1 + items.length) % items.length];
      if (prev) prev.focus({ preventScroll: true });
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus({ preventScroll: true });
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus({ preventScroll: true });
    }
  });

  document.getElementById("close-view-dropdown-btn").addEventListener("click", () => {
    closeViewDropdown({ restoreFocus: true });
  });

  viewMenu.addEventListener("click", (e) => {
    const item = e.target.closest("[data-view]");
    if (!item) return;
    state.viewMode = item.dataset.view;
    localStorage.setItem(VIEW_MODE_KEY, state.viewMode);
    if (typeof scheduleCloudProfileSync === "function") scheduleCloudProfileSync();
    updateViewModeUI();
    closeViewDropdown({ restoreFocus: true });
  });

  // Close popovers & smart dropdowns on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#view-dropdown")) closeViewDropdown();
    if (!e.target.closest("#library-dropdown-wrap")) closeLibraryDropdown();
    if (!e.target.closest(".autocomplete-wrap")) closeDishSuggestions();
    if (!e.target.closest("#editor-autocomplete-portal") && !e.target.classList.contains("ing-name-input")) {
      closeIngredientPortal();
    }
    const mobilePop = document.getElementById("mobile-search-popover");
    if (
      mobilePop &&
      !mobilePop.classList.contains("hidden") &&
      !e.target.closest("#mobile-search-popover") &&
      !e.target.closest("#floating-search-btn") &&
      !e.target.closest('[data-dock="search"]')
    ) {
      closeMobileSearchPopover({ restoreFocus: false });
    }
  });

  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.activeCategory = "All";
    syncSearchInputs("");
    renderCategories();
    renderRecipeGrid();
  });

  // Recipe Grid Interactions (Click + Keyboard)
  const recipeGridEl = document.getElementById("recipe-grid");
  recipeGridEl.addEventListener("click", (e) => {
    const cardScaleBtn = e.target.closest("[data-card-scale]");
    if (cardScaleBtn) {
      e.stopPropagation();
      adjustRecipeServings(cardScaleBtn.dataset.targetId, Number(cardScaleBtn.dataset.cardScale));
      return;
    }

    const commLikeBtn = e.target.closest("[data-comm-like-id]");
    if (commLikeBtn) {
      e.stopPropagation();
      handleCommunityLikeClick(commLikeBtn.dataset.commLikeId);
      return;
    }

    const commSaveBtn = e.target.closest("[data-comm-save-id]");
    if (commSaveBtn) {
      e.stopPropagation();
      const post = communityState.posts.find((p) => p.id === commSaveBtn.dataset.commSaveId);
      if (post) saveCommunityPostToLocal(post);
      return;
    }

    const favBtn = e.target.closest("[data-fav-id]");
    if (favBtn) {
      e.stopPropagation();
      const rec = state.recipes.find((r) => r.id === favBtn.dataset.favId);
      if (rec) {
        rec.favorite = !rec.favorite;
        saveRecipes();
        syncRecipeUpsertToCloud(rec);
        renderRecipeGrid();
        showToast(rec.favorite ? `Saved "${rec.title}" to Favorites` : "Removed from Favorites");
      }
      return;
    }

    const card = e.target.closest("[data-recipe-id]");
    if (card) {
      if (state.activeCategory === "Community") {
        const post = communityState.posts.find((p) => p.id === card.dataset.recipeId);
        if (post) openRecipeModal(post.id, { communityPost: post });
      } else {
        openRecipeModal(card.dataset.recipeId);
      }
    }
  });

  recipeGridEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.closest("button")) return;
    const card = e.target.closest("[data-recipe-id]");
    if (!card) return;
    e.preventDefault();
    if (state.activeCategory === "Community") {
      const post = communityState.posts.find((p) => p.id === card.dataset.recipeId);
      if (post) openRecipeModal(post.id, { communityPost: post });
    } else {
      openRecipeModal(card.dataset.recipeId);
    }
  });

  // Recipe Detail Modal Interactions
  document.getElementById("close-modal-btn").addEventListener("click", () => closeRecipeModal());
  document.getElementById("recipe-modal").addEventListener("click", (e) => {
    if (e.target.id === "recipe-modal") {
      return; // Handled safely by bindSafeBackdropClose()
    }

    const scaleBtn = e.target.closest("[data-scale]");
    if (scaleBtn && state.openRecipeId) {
      const action = scaleBtn.dataset.scale === "reset" ? "reset" : Number(scaleBtn.dataset.scale);
      adjustRecipeServings(state.openRecipeId, action);
      return;
    }

    if (e.target.closest("#share-open-recipe-btn") && state.openRecipeId) {
      const rec =
        (window.__wikiPreviewRecipe?.id === state.openRecipeId ? window.__wikiPreviewRecipe : null) ||
        findRecipeById(state.openRecipeId);
      if (rec) shareRecipeAsPng(rec);
      return;
    }

    if (e.target.closest("#yt-open-recipe-btn") && state.openRecipeId) {
      const rec =
        (window.__wikiPreviewRecipe?.id === state.openRecipeId ? window.__wikiPreviewRecipe : null) ||
        findRecipeById(state.openRecipeId);
      if (rec && typeof openYouTubeTutorialModal === "function") openYouTubeTutorialModal(rec.title);
      return;
    }

    if (e.target.closest("#wiki-save-open-btn") && window.__wikiPreviewRecipe) {
      const item = window.__wikiPreviewItem;
      closeRecipeModal({ restoreFocus: false });
      openEditorModal(null);
      if (item) setTimeout(() => applyWorldMealToEditor(item), 160);
      return;
    }

    if (e.target.closest("#publish-community-btn") && state.openRecipeId) {
      const rec = state.recipes.find((r) => r.id === state.openRecipeId);
      if (rec && typeof openFeedWithRecipe === "function") {
        closeRecipeModal();
        openFeedWithRecipe(rec);
      } else if (rec) {
        handlePublishToCommunity(rec);
      }
      return;
    }

    if (e.target.closest("#comm-save-open-btn") && communityState.openPost) {
      saveCommunityPostToLocal(communityState.openPost);
      return;
    }

    if (e.target.closest("#comm-like-open-btn") && communityState.openPost) {
      handleCommunityLikeClick(communityState.openPost.id);
      return;
    }

    if (e.target.closest("#comm-pin-open-btn") && communityState.openPost) {
      handleAdminToggleFeatured(communityState.openPost);
      return;
    }

    if (e.target.closest("#comm-edit-open-btn") && communityState.openPost) {
      const post = communityState.openPost;
      editorContext = { mode: "community", targetId: post.id };
      openEditorModal(post);
      return;
    }

    const commDelBtn = e.target.closest("#comm-delete-open-btn");
    if (commDelBtn && communityState.openPost) {
      if (commDelBtn.dataset.confirm === "true") {
        clearTimeout(state.deleteConfirmTimer);
        handleDeleteCommunityPost(communityState.openPost.id);
      } else {
        commDelBtn.dataset.confirm = "true";
        commDelBtn.innerHTML = `${ICONS.trash} <span>Tap again to Remove</span>`;
        clearTimeout(state.deleteConfirmTimer);
        state.deleteConfirmTimer = setTimeout(() => {
          commDelBtn.dataset.confirm = "false";
          commDelBtn.innerHTML = `${ICONS.trash} <span>Remove</span>`;
        }, 4000);
      }
      return;
    }

    if (e.target.closest("#comm-report-open-btn") && communityState.openPost) {
      openReportModal(communityState.openPost);
      return;
    }

    if (e.target.closest("#edit-open-recipe-btn") && state.openRecipeId) {
      const rec = state.recipes.find((r) => r.id === state.openRecipeId);
      if (rec) {
        editorContext = { mode: "personal", targetId: null };
        openEditorModal(rec);
      }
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
      const rec = findRecipeById(state.openRecipeId);
      if (rec) openCookMode(rec);
    }
  });

  // Desktop Menu Bar Buttons (inline docked under persistent top header, matching Mobile!)
  document.getElementById("settings-btn").addEventListener("click", () => openSettingsModal("account", { asPage: true }));
  document.getElementById("acct-settings-subtabs")?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-settings-tab]");
    if (!tab) return;
    setSettingsModalTab(tab.dataset.settingsTab);
  });

  // Left-side Floating Search Orb (Dishes & Favorites only!)
  document.getElementById("floating-search-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const pop = document.getElementById("mobile-search-popover");
    const radio = document.getElementById("cozy-radio");
    if (!pop) return;
    const opening = pop.classList.contains("hidden");
    if (opening) {
      captureOverlayFocus("mobileSearch", e.currentTarget);
      pop.classList.remove("hidden");
      radio?.classList.add("hidden-by-search");
      syncMobileSearchClearBtn();
      if (typeof syncMobileSearchAboveKeyboard === "function") syncMobileSearchAboveKeyboard();
      document.getElementById("mobile-search-input")?.focus();
    } else {
      closeMobileSearchPopover({ restoreFocus: true });
    }
  });

  document.getElementById("add-recipe-btn").addEventListener("click", () => {
    editorContext = { mode: "personal", targetId: null };
    openEditorModal(null, { asPage: true });
  });

  // Mobile 5-Tab Sliding Liquid Glass Dock: Dishes | Favorites | Explore | New | Account
  document.querySelector(".mobile-glass-dock").addEventListener("click", (e) => {
    const item = e.target.closest("[data-dock]");
    if (!item) return;
    const action = item.dataset.dock;
    const closeDockedPages = () => {
      closeMobileSearchPopover();
      if (document.body.classList.contains("is-page-new")) closeEditorModal({ fromPopstate: true });
      if (document.body.classList.contains("is-page-account")) closeSettingsModal({ fromPopstate: true });
    };

    if (action === "all") {
      closeDockedPages();
      state.activeCategory = "All";
      renderCategories();
      renderRecipeGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "favorites") {
      closeDockedPages();
      state.activeCategory = "Favorites";
      renderCategories();
      renderRecipeGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "community") {
      closeDockedPages();
      state.activeCategory = "Community";
      renderCategories();
      renderRecipeGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "add") {
      closeMobileSearchPopover();
      if (document.body.classList.contains("is-page-account")) closeSettingsModal({ fromPopstate: true });
      editorContext = { mode: "personal", targetId: null };
      openEditorModal(null, { asPage: true });
    } else if (action === "account") {
      closeMobileSearchPopover();
      if (document.body.classList.contains("is-page-new")) closeEditorModal({ fromPopstate: true });
      openSettingsModal("account", { asPage: true });
    }
    if (typeof updateSlidingNavIndicators === "function") updateSlidingNavIndicators();
    if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
  });

  // Multi-Library Selector Dropdown
  document.getElementById("library-dropdown-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const menu = document.getElementById("library-dropdown-menu");
    const open = menu.classList.contains("hidden");
    menu.classList.toggle("hidden", !open);
    e.currentTarget.setAttribute("aria-expanded", String(open));
    const dishBox = document.getElementById("dish-suggestions");
    const dishOpen = Boolean(dishBox && !dishBox.classList.contains("hidden"));
    setEditorSectionDropdownOpen(menu, open || dishOpen);
  });

  document.getElementById("close-library-dropdown-btn").addEventListener("click", () => {
    closeLibraryDropdown({ restoreFocus: true });
  });

  document.getElementById("library-dropdown-menu").addEventListener("change", (e) => {
    const id = e.target.dataset.libId;
    if (!id) return;
    if (e.target.checked) state.activeLibraries.add(id);
    else state.activeLibraries.delete(id);
    saveActiveLibraries();
    if (typeof scheduleCloudProfileSync === "function") scheduleCloudProfileSync();
    updateLibraryBadge();
  });

  document.getElementById("library-select-all-btn").addEventListener("click", (e) => {
    const allIds = [...DEFAULT_LIBRARIES];
    const allChecked = allIds.every((id) => state.activeLibraries.has(id));
    if (allChecked) {
      state.activeLibraries = new Set();
      document.querySelectorAll("#library-dropdown-menu [data-lib-id]").forEach((cb) => {
        cb.checked = false;
      });
      e.currentTarget.textContent = "All";
    } else {
      state.activeLibraries = new Set(allIds);
      document.querySelectorAll("#library-dropdown-menu [data-lib-id]").forEach((cb) => {
        cb.checked = true;
      });
      e.currentTarget.textContent = "None";
    }
    saveActiveLibraries();
    updateLibraryBadge();
  });

  // Cuisine / Nation & Food-Type Discovery Chips + Surprise Me
  document.getElementById("discover-cuisine-chips")?.addEventListener("click", (e) => {
    const chip = e.target.closest(".discover-chip");
    if (!chip) return;
    document.querySelectorAll(".discover-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    discoverDishesByFilter(chip.dataset.discoverType, chip.dataset.discoverVal);
  });

  document.getElementById("discover-surprise-btn")?.addEventListener("click", () => {
    document.querySelectorAll(".discover-chip").forEach((c) => c.classList.remove("active"));
    discoverDishesByFilter("surprise", "Random");
  });

  document.getElementById("discover-results")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-world-meal-idx]");
    if (!btn) return;
    const meal = state.lastWorldMeals[Number(btn.dataset.worldMealIdx)];
    if (meal) applyWorldMealToEditor(meal);
  });

  // Smart Split & Auto Chef-Tips Button in Editor
  document.getElementById("smart-split-steps-btn").addEventListener("click", () => {
    const container = document.getElementById("steps-builder");
    const rawLines = Array.from(container.querySelectorAll(".step-text-input"))
      .map((el) => el.value.trim())
      .filter(Boolean)
      .join("\n");
    const split = smartBreakDownSteps(rawLines);
    if (split.length === 0) {
      showToast("Paste or write a step first");
      return;
    }
    container.innerHTML = "";
    split.forEach((text, i) => {
      container.appendChild(
        createStepRowEl({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }, i)
      );
    });
    showToast(`Smart split into ${split.length} clear steps with tips!`);
  });

  // Recipe Editor Modal + World Cookbook Autofill + Smart Ingredient Search
  document.getElementById("close-editor-btn").addEventListener("click", () => closeEditorModal());
  document.getElementById("cancel-editor-btn").addEventListener("click", () => closeEditorModal());
  bindSafeBackdropClose(document.getElementById("editor-modal"), closeEditorModal);

  document.getElementById("recipe-title-input").addEventListener("input", (e) => {
    const q = e.target.value.trim();
    clearTimeout(state.dishSearchTimer);
    if (q.length < 2) {
      closeDishSuggestions();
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

  // Smart Ingredient Search Portal & Live Nutrition Recalc
  const ingBuilder = document.getElementById("ingredients-builder");
  const ingPortal = document.getElementById("editor-autocomplete-portal");
  const editorCardEl = document.querySelector("#editor-modal .editor-card");

  ingBuilder.addEventListener("focusin", (e) => {
    if (e.target.classList.contains("ing-name-input")) {
      if (suppressNextPortalFocus) {
        suppressNextPortalFocus = false;
        return;
      }
      openIngredientPortal(e.target);
    }
  });

  ingBuilder.addEventListener("input", (e) => {
    if (e.target.classList.contains("ing-name-input")) {
      suppressNextPortalFocus = false;
      openIngredientPortal(e.target);
    }
    autoCalculateNutrition(false);
  });

  ingBuilder.addEventListener("change", () => autoCalculateNutrition(false));

  // Prevent portal clicks from EVER bubbling to #editor-modal or clicking through after hide!
  ingPortal.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (e.target.closest("[data-pick-ing]")) {
      e.preventDefault(); // Keep input focused cleanly without blur race
    }
  });
  ingPortal.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    if (e.target.closest("[data-pick-ing]")) e.preventDefault();
  });
  ingPortal.addEventListener("click", (e) => {
    e.stopPropagation();
    const pickBtn = e.target.closest("[data-pick-ing]");
    if (!pickBtn || !activeIngredientInput) return;
    e.preventDefault();
    const targetInput = activeIngredientInput;
    const pickedName = pickBtn.dataset.pickIng;
    targetInput.value = pickedName;
    closeIngredientPortal();
    autoCalculateNutrition(false);
    try {
      targetInput.focus({ preventScroll: true });
    } catch (_) {}
  });

  if (editorCardEl) {
    editorCardEl.addEventListener("scroll", positionIngredientPortal, { passive: true });
  }
  window.addEventListener("resize", positionIngredientPortal, { passive: true });

  ingBuilder.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove-row]");
    if (rm) {
      if (ingBuilder.children.length <= 1) {
        showToast("Keep at least 1 ingredient row.");
        return;
      }
      const row = rm.closest(".ingredient-row-editor");
      if (activeIngredientInput && row.contains(activeIngredientInput)) {
        closeIngredientPortal();
      }
      row.remove();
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
    if (!url) {
      state.editorPhotoData = "";
      setEditorPhotoPreview("", "Uploaded photos are automatically resized & compressed.");
      return;
    }
    // Only live-preview actual URLs/data-URIs (keyword text waits for Search button — prevents 404s!)
    if (/^https?:\/\//i.test(url) || url.startsWith("data:image/")) {
      state.editorPhotoData = "";
      setEditorPhotoPreview(url, "Previewing web image URL.");
    }
  });

  document.getElementById("clear-photo-btn").addEventListener("click", () => {
    state.editorPhotoData = "";
    document.getElementById("photo-file-input").value = "";
    document.getElementById("photo-url-input").value = "";
    setEditorPhotoPreview("", "Photo removed — default FireRecipe artwork will be used.");
  });

  document.getElementById("recipe-form").addEventListener("submit", handleRecipeFormSubmit);

  // Settings Modal (Appearance, Cards, Assistant & Export/Backup)
  document.getElementById("close-settings-btn").addEventListener("click", () => closeSettingsModal());
  // Safe backdrop dismissal wired via bindSafeBackdropClose() in setupV24Events()

  document.getElementById("theme-segmented").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-choice]");
    if (!btn) return;
    state.settings.theme = btn.dataset.themeChoice;
    saveSettings();
    applyTheme();
  });

  const ambFireToggle = document.getElementById("toggle-ambient-fire");
  if (ambFireToggle) {
    ambFireToggle.addEventListener("change", () => {});
  }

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

  // Multi-Dish Cooking Assistant Hub Listeners
  document.getElementById("cook-close-btn").addEventListener("click", () => closeCookMode());
  document.getElementById("cook-notify-btn").addEventListener("click", requestTimerNotificationPermission);
  document.getElementById("cook-voice-btn").addEventListener("click", speakCurrentCookStep);
  document.getElementById("cook-dark-toggle-btn").addEventListener("click", (e) => {
    cookState.darkMode = !cookState.darkMode;
    state.settings.cookDarkMode = cookState.darkMode;
    saveSettings();
    document.getElementById("cook-mode-overlay").classList.toggle("cook-dark", cookState.darkMode);
    e.currentTarget.classList.toggle("is-active", cookState.darkMode);
  });

  document.getElementById("cook-done-banner").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-alert-action]");
    if (!btn) return;
    const row = btn.closest("[data-alert-recipe]");
    const sess = cookState.sessions.find((s) => s.recipeId === row?.dataset.alertRecipe);
    const t = sess?.timers.find((x) => x.id === row?.dataset.alertTimer);
    if (!t) return;
    if (btn.dataset.alertAction === "plus2") {
      t.remainingSec = 120;
      t.endAt = Date.now() + 120 * 1000;
      t.done = false;
      t.acknowledged = false;
      t.running = true;
      ensureCookTimerLoop();
      syncWakeLock();
    } else if (btn.dataset.alertAction === "dismiss") {
      t.acknowledged = true;
    }
    saveCookState();
    syncAlarmLoopAndOverlay();
    renderCookSessionTabs();
    renderCookDoneBanner();
    renderCookTimersBar();
    updateDockCookBadge();
  });

  document.getElementById("cook-session-tabs").addEventListener("click", (e) => {
    const closeX = e.target.closest("[data-end-session]");
    if (closeX) {
      e.stopPropagation();
      endCookSession(closeX.dataset.endSession);
      return;
    }
    const tab = e.target.closest("[data-switch-session]");
    if (tab) {
      stopSpeech();
      cookState.activeRecipeId = tab.dataset.switchSession;
      saveCookState();
      renderCookSessionTabs();
      renderCookMode();
      renderCookTimersBar();
    }
  });

  document.getElementById("cook-mode-body").addEventListener("click", (e) => {
    const session = getActiveSession();
    if (!session) return;

    const scaleBtn = e.target.closest("[data-cook-scale]");
    if (scaleBtn) {
      adjustRecipeServings(session.recipe.id, Number(scaleBtn.dataset.cookScale));
      renderCookMode();
      return;
    }

    const prepItem = e.target.closest("[data-prep-idx]");
    if (prepItem) {
      const i = Number(prepItem.dataset.prepIdx);
      if (session.prepChecked.has(i)) session.prepChecked.delete(i);
      else session.prepChecked.add(i);
      saveCookState();
      renderCookMode();
      return;
    }

    const jumpBtn = e.target.closest("[data-cook-jump]");
    if (jumpBtn) {
      stopSpeech();
      session.stepIndex = Number(jumpBtn.dataset.cookJump);
      saveCookState();
      renderCookMode();
      return;
    }

    const timerBtn = e.target.closest("[data-start-timer]");
    if (timerBtn) {
      addCookTimer(timerBtn.dataset.timerLabel || "Timer", Number(timerBtn.dataset.startTimer));
      return;
    }

    const customTimerBtn = e.target.closest("#cook-custom-timer-btn");
    if (customTimerBtn) {
      const inp = document.getElementById("cook-custom-timer-input");
      const mins = Number(inp?.value);
      if (!mins || mins <= 0) {
        showToast("Enter minutes (1–600) to start a custom timer.");
        inp?.focus();
        return;
      }
      addCookTimer(customTimerBtn.dataset.timerLabel || "Custom", Math.min(600, mins));
      inp.value = "";
      return;
    }

    const actionBtn = e.target.closest("[data-cook-action]");
    if (actionBtn) {
      if (actionBtn.dataset.cookAction === "share") shareRecipeAsPng(session.recipe);
      else if (actionBtn.dataset.cookAction === "victory-photo" && typeof openVictoryPhotoModal === "function") {
        openVictoryPhotoModal(session.recipe);
      } else if (actionBtn.dataset.cookAction === "restart") {
        session.stepIndex = -1;
        session.prepChecked.clear();
        saveCookState();
        renderCookMode();
      }
    }
  });

  document.getElementById("cook-mode-footer").addEventListener("click", (e) => {
    const session = getActiveSession();
    if (!session) return;
    const finishBtn = e.target.closest("[data-cook-action='finish-close']");
    if (finishBtn) {
      endCookSession(session.recipeId);
      return;
    }
    const nav = e.target.closest("[data-cook-nav]");
    if (!nav) return;
    stopSpeech();
    const action = nav.dataset.cookNav;
    if (action === "minimize") {
      closeCookMode();
    } else if (action === "next") {
      session.stepIndex = Math.min(session.recipe.steps.length, session.stepIndex + 1);
      saveCookState();
      renderCookMode();
    } else if (action === "prev") {
      session.stepIndex = Math.max(-1, session.stepIndex - 1);
      saveCookState();
      renderCookMode();
    }
  });

  // Horizontal Swipe Navigation in Cook Mode
  let cookTouchStartX = 0;
  let cookTouchStartY = 0;
  const cookBodyEl = document.getElementById("cook-mode-body");
  cookBodyEl.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      cookTouchStartX = e.touches[0].clientX;
      cookTouchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  cookBodyEl.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const session = getActiveSession();
      if (!session) return;
      const dx = e.changedTouches[0].clientX - cookTouchStartX;
      const dy = e.changedTouches[0].clientY - cookTouchStartY;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stopSpeech();
        if (dx < 0) {
          session.stepIndex = Math.min(session.recipe.steps.length, session.stepIndex + 1);
        } else {
          session.stepIndex = Math.max(-1, session.stepIndex - 1);
        }
        saveCookState();
        renderCookMode();
      }
    },
    { passive: true }
  );

  document.getElementById("cook-timers-bar").addEventListener("click", (e) => {
    const session = getActiveSession();
    if (!session) return;
    const btn = e.target.closest("[data-timer-action]");
    if (!btn) return;
    const pill = btn.closest("[data-timer-id]");
    const id = pill?.dataset.timerId;
    const t = session.timers.find((x) => x.id === id);
    if (!t) return;
    const act = btn.dataset.timerAction;
    if (act === "toggle") {
      t.running = !t.running;
      t.endAt = t.running ? Date.now() + t.remainingSec * 1000 : null;
      if (t.running) {
        getAlarmAudioContext();
        ensureCookTimerLoop();
      }
    } else if (act === "plus") {
      t.remainingSec = (t.done ? 0 : t.remainingSec) + 60;
      t.endAt = Date.now() + t.remainingSec * 1000;
      t.done = false;
      t.acknowledged = false;
      t.running = true;
      getAlarmAudioContext();
      ensureCookTimerLoop();
    } else if (act === "remove") {
      session.timers = session.timers.filter((x) => x.id !== id);
    }
    saveCookState();
    syncAlarmLoopAndOverlay();
    syncWakeLock();
    renderCookSessionTabs();
    renderCookDoneBanner();
    renderCookTimersBar();
    updateDockCookBadge();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      reconcileCookTimerTimestamps({ triggerAlerts: true });
    }
    syncWakeLock();
    applyAmbientFireSetting();
  });

  window.addEventListener("popstate", (e) => {
    if (isTransitioningOverlay) return;
    const nextOverlay = e.state?.fireOverlay || null;
    if (!document.getElementById("walkthrough-overlay")?.classList.contains("hidden") && nextOverlay !== "walkthrough") {
      closeWalkthrough({ markDone: true, fromPopstate: true });
    } else if (!document.getElementById("cook-mode-overlay").classList.contains("hidden") && nextOverlay !== "cook") {
      closeCookMode({ fromPopstate: true });
    } else if (!document.getElementById("pending-approval-modal")?.classList.contains("hidden") && nextOverlay !== "pending") {
      closePendingApprovalModal({ fromPopstate: true });
    } else if (!document.getElementById("report-modal")?.classList.contains("hidden") && nextOverlay !== "report") {
      closeReportModal({ fromPopstate: true });
    } else if (!document.getElementById("admin-modal")?.classList.contains("hidden") && nextOverlay !== "admin") {
      closeAdminModal({ fromPopstate: true });
    } else if (!document.getElementById("sync-merge-modal")?.classList.contains("hidden") && nextOverlay !== "merge") {
      closeSyncMergeModal({ fromPopstate: true });
    } else if (!document.getElementById("auth-modal")?.classList.contains("hidden") && nextOverlay !== "auth") {
      closeAuthModal({ fromPopstate: true });
    } else if (!document.getElementById("editor-modal").classList.contains("hidden") && nextOverlay !== "editor") {
      closeEditorModal({ fromPopstate: true });
    } else if (!document.getElementById("settings-modal").classList.contains("hidden") && nextOverlay !== "settings") {
      closeSettingsModal({ fromPopstate: true });
    } else if (state.openRecipeId && nextOverlay !== "recipe") {
      closeRecipeModal({ fromPopstate: true });
    }
  });

  document.addEventListener("keydown", (e) => {
    // Modal Tab focus trap
    if (e.key === "Tab") {
      const topModal = getTopOpenModalEl();
      if (topModal) {
        const focusables = getFocusableElements(topModal);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !topModal.contains(document.activeElement))) {
            e.preventDefault();
            last.focus({ preventScroll: true });
          } else if (!e.shiftKey && (document.activeElement === last || !topModal.contains(document.activeElement))) {
            e.preventDefault();
            first.focus({ preventScroll: true });
          }
        }
      }
      return;
    }

    const cookOpen = !document.getElementById("cook-mode-overlay").classList.contains("hidden");
    const session = getActiveSession();
    if (cookOpen && session) {
      if (e.key === "ArrowRight" && document.activeElement?.id !== "cook-custom-timer-input") {
        stopSpeech();
        session.stepIndex = Math.min(session.recipe.steps.length, session.stepIndex + 1);
        renderCookMode();
        return;
      }
      if (e.key === "ArrowLeft" && document.activeElement?.id !== "cook-custom-timer-input") {
        stopSpeech();
        session.stepIndex = Math.max(-1, session.stepIndex - 1);
        renderCookMode();
        return;
      }
      if (e.key === "Escape") {
        closeCookMode();
        return;
      }
    }

    if (walkthroughState.active) {
      if (e.key === "ArrowRight") {
        if (walkthroughState.index < walkthroughState.steps.length - 1) {
          walkthroughState.index += 1;
          renderWalkthroughStep();
        } else {
          closeWalkthrough({ markDone: true });
        }
        return;
      }
      if (e.key === "ArrowLeft") {
        if (walkthroughState.index > 0) {
          walkthroughState.index -= 1;
          renderWalkthroughStep();
        }
        return;
      }
    }

    if (introActive && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
      dismissIntroSplash();
      return;
    }

    if (e.key === "Escape") {
      // Urgent timer alarm takes top Escape priority!
      const alarmEl = document.getElementById("timer-alarm-overlay");
      if (alarmEl && !alarmEl.classList.contains("hidden")) {
        document.getElementById("alarm-stop-all-btn")?.click();
        return;
      }
      // Single-layer Escape precedence
      const walkOverlay = document.getElementById("walkthrough-overlay");
      if (walkOverlay && !walkOverlay.classList.contains("hidden")) {
        closeWalkthrough({ markDone: true });
        return;
      }
      const ingPortalEl = document.getElementById("editor-autocomplete-portal");
      if (ingPortalEl && !ingPortalEl.classList.contains("hidden")) {
        const targetBack = activeIngredientInput;
        closeIngredientPortal();
        if (targetBack) {
          if (document.activeElement !== targetBack) {
            suppressNextPortalFocus = true;
          }
          try {
            targetBack.focus({ preventScroll: true });
          } catch (_) {}
        }
        return;
      }
      const dishBox = document.getElementById("dish-suggestions");
      if (dishBox && !dishBox.classList.contains("hidden")) {
        closeDishSuggestions();
        document.getElementById("recipe-title-input")?.focus({ preventScroll: true });
        return;
      }
      const libMenu = document.getElementById("library-dropdown-menu");
      if (libMenu && !libMenu.classList.contains("hidden")) {
        closeLibraryDropdown({ restoreFocus: true });
        return;
      }
      const viewMenuEl = document.getElementById("view-dropdown-menu");
      if (viewMenuEl && !viewMenuEl.classList.contains("hidden")) {
        closeViewDropdown({ restoreFocus: true });
        return;
      }
      const mobilePopEl = document.getElementById("mobile-search-popover");
      if (mobilePopEl && !mobilePopEl.classList.contains("hidden")) {
        closeMobileSearchPopover({ restoreFocus: true });
        return;
      }
      const pendingModalEl = document.getElementById("pending-approval-modal");
      if (pendingModalEl && !pendingModalEl.classList.contains("hidden")) {
        closePendingApprovalModal();
        return;
      }
      const reportModalEl = document.getElementById("report-modal");
      if (reportModalEl && !reportModalEl.classList.contains("hidden")) {
        closeReportModal();
        return;
      }
      const adminModalEl = document.getElementById("admin-modal");
      if (adminModalEl && !adminModalEl.classList.contains("hidden")) {
        closeAdminModal();
        return;
      }
      const mergeModalEl = document.getElementById("sync-merge-modal");
      if (mergeModalEl && !mergeModalEl.classList.contains("hidden")) {
        closeSyncMergeModal();
        return;
      }
      const authModalEl = document.getElementById("auth-modal");
      if (authModalEl && !authModalEl.classList.contains("hidden")) {
        closeAuthModal();
        return;
      }
      if (!document.getElementById("editor-modal").classList.contains("hidden")) {
        closeEditorModal();
        return;
      }
      if (!document.getElementById("settings-modal").classList.contains("hidden")) {
        closeSettingsModal();
        return;
      }
      if (state.openRecipeId) {
        closeRecipeModal();
        return;
      }
      const radioExp = document.getElementById("radio-expanded");
      if (radioExp && !radioExp.classList.contains("hidden")) {
        closeRadioExpanded({ restoreFocus: true });
      }
    }
  });
}

/* ---------------------------------------------------------
   12.5 MOBILE ZOOM GUARD (Prevent double-tap & pinch zoom on phones)
   --------------------------------------------------------- */
function initMobileZoomGuard() {
  // Block iOS Safari multi-touch pinch gesture events
  ["gesturestart", "gesturechange", "gestureend"].forEach((evt) => {
    document.addEventListener(
      evt,
      (e) => {
        e.preventDefault();
      },
      { passive: false }
    );
  });

  // Prevent rapid double-tap zoom on buttons/cards without blocking text inputs
  let lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      const target = e.target;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );
}

/* ---------------------------------------------------------
   12.6 INTERACTIVE SPOTLIGHT WALKTHROUGH (New Users + Settings Replay)
   --------------------------------------------------------- */
const WALKTHROUGH_STEPS = [
  {
    title: "Welcome & Language",
    body: "Choose English or Tiếng Việt below! Switching language also updates the FireRecipe name and translates recipes automatically.",
    desktopSelector: "#settings-btn",
    mobileSelector: "#settings-btn",
    radius: 18,
    showLangPicker: true
  },
  {
    title: "Sliding Navigation",
    body: "Glide effortlessly between Dishes, Favorites, and Explore — right in the header on desktop or the bottom dock on mobile.",
    desktopSelector: "#desktop-sliding-nav",
    mobileSelector: "#mobile-glass-dock",
    radius: 26
  },
  {
    title: "Explore: Community & 2,700+ Wiki",
    body: "Tap Explore to switch between Community dishes shared by chefs and the 2,700+ dish Cookbook Libraries Wiki!",
    desktopSelector: '[data-nav-tab="Community"]',
    mobileSelector: '[data-dock="community"]',
    radius: 18
  },
  {
    title: "Smart Global Search",
    body: "Search prioritizes Saved dishes first, then Explore and all 7 connected recipe libraries with one-tap + Add.",
    desktopSelector: "#menubar-search-wrap",
    mobileSelector: '[data-dock="search"]',
    radius: 18
  },
  {
    title: "Scale Servings Live",
    body: "Tap − or + on any dish card to instantly adjust metric ingredient amounts (g, kg, ml, L) for your crowd.",
    desktopSelector: ".card-servings-stepper",
    mobileSelector: ".card-servings-stepper",
    radius: 16
  },
  {
    title: "Cook, Chat & Radio Pills",
    body: "Use the frosted pills at bottom-right for Cook timers, live Worldchat, or ad-free radio & YouTube. Enable timer alerts below!",
    desktopSelector: "#floating-trio",
    mobileSelector: "#floating-trio",
    radius: 22,
    showAlertsPrompt: true
  },
  {
    title: "Lean List & A–Z Bar",
    body: "Open the View menu to switch layouts, sort A–Z / Latest / Oldest, scrub alphabetically, or clean up duplicate dishes.",
    desktopSelector: "#view-dropdown-btn",
    mobileSelector: "#view-dropdown-btn",
    radius: 16
  },
  {
    title: "Account, Colors & Natural Voice",
    body: "Open your combined Account & Settings chip for theme colors, selfie avatar, natural Read-Aloud voice, backups, or tour replay.",
    desktopSelector: "#settings-btn",
    mobileSelector: "#settings-btn",
    radius: 18
  }
];

const walkthroughState = {
  active: false,
  index: 0,
  steps: []
};

function isElementVisibleForTour(el) {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function getResolvedTourSteps() {
  const isMobile = window.innerWidth <= 680;
  return WALKTHROUGH_STEPS.map((step) => {
    const primarySel = isMobile ? step.mobileSelector : step.desktopSelector;
    const fallbackSel = isMobile ? step.desktopSelector : step.mobileSelector;
    const el =
      (primarySel && document.querySelector(primarySel)) ||
      (fallbackSel && document.querySelector(fallbackSel));
    return isElementVisibleForTour(el) ? { ...step, targetEl: el } : null;
  }).filter(Boolean);
}

function positionWalkthroughCard(step) {
  const spotlight = document.getElementById("walkthrough-spotlight");
  const card = document.getElementById("walkthrough-card");
  if (!spotlight || !card || !step?.targetEl) return;

  const rect = step.targetEl.getBoundingClientRect();
  const pad = 7;
  const top = Math.max(8, rect.top - pad);
  const left = Math.max(8, rect.left - pad);
  const width = Math.min(window.innerWidth - 16, rect.width + pad * 2);
  const height = Math.min(window.innerHeight - 16, rect.height + pad * 2);

  spotlight.style.top = `${top}px`;
  spotlight.style.left = `${left}px`;
  spotlight.style.width = `${width}px`;
  spotlight.style.height = `${height}px`;
  spotlight.style.borderRadius = `${step.radius || 16}px`;

  // Measure card then position cleanly below or above spotlight within viewport
  const cardRect = card.getBoundingClientRect();
  const cardW = cardRect.width || Math.min(320, window.innerWidth - 28);
  const cardH = cardRect.height || 180;
  const margin = 14;

  let cardTop = rect.bottom + margin;
  if (cardTop + cardH > window.innerHeight - margin) {
    cardTop = rect.top - cardH - margin;
  }
  if (cardTop < margin) {
    cardTop = Math.max(margin, (window.innerHeight - cardH) / 2);
  }

  let cardLeft = rect.left + rect.width / 2 - cardW / 2;
  cardLeft = Math.max(margin, Math.min(cardLeft, window.innerWidth - cardW - margin));

  card.style.top = `${Math.round(cardTop)}px`;
  card.style.left = `${Math.round(cardLeft)}px`;
}

function renderWalkthroughStep() {
  const overlay = document.getElementById("walkthrough-overlay");
  if (!overlay || !walkthroughState.active) return;
  const step = walkthroughState.steps[walkthroughState.index];
  if (!step) {
    closeWalkthrough({ markDone: true });
    return;
  }

  // Instant scroll + two-frame layout lock prevents Safari smooth-scroll spotlight drift!
  try {
    step.targetEl.scrollIntoView({ behavior: "instant", block: "center", inline: "nearest" });
  } catch (_) {
    try {
      step.targetEl.scrollIntoView(true);
    } catch (__) {}
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => positionWalkthroughCard(step));
  });
  setTimeout(() => positionWalkthroughCard(step), 120);

  document.getElementById("walkthrough-step-counter").textContent =
    `${walkthroughState.index + 1} of ${walkthroughState.steps.length}`;
  document.getElementById("walkthrough-title").textContent = step.title;
  document.getElementById("walkthrough-body").textContent = step.body;

  const langPickerEl = document.getElementById("walkthrough-lang-picker");
  if (langPickerEl) {
    langPickerEl.classList.toggle("hidden", !step.showLangPicker);
  }

  const alertsBtn = document.getElementById("walkthrough-enable-alerts-btn");
  const alertsLabel = document.getElementById("walkthrough-enable-alerts-label");
  if (alertsBtn && alertsLabel) {
    const canAsk = "Notification" in window;
    alertsBtn.classList.toggle("hidden", !step.showAlertsPrompt || !canAsk);
    if (canAsk && Notification.permission === "granted") {
      alertsLabel.textContent = "Timer Notifications Enabled ✓";
      alertsBtn.disabled = true;
    } else {
      alertsLabel.textContent = "Enable Timer Notifications";
      alertsBtn.disabled = false;
    }
  }

  const backBtn = document.getElementById("walkthrough-back-btn");
  const nextBtn = document.getElementById("walkthrough-next-btn");
  if (backBtn) backBtn.disabled = walkthroughState.index === 0;
  if (nextBtn) {
    nextBtn.textContent =
      walkthroughState.index === walkthroughState.steps.length - 1 ? "Get Started" : "Next";
  }

  const fillEl = document.getElementById("walkthrough-progress-fill");
  if (fillEl && walkthroughState.steps.length > 0) {
    const pct = Math.round(((walkthroughState.index + 1) / walkthroughState.steps.length) * 100);
    fillEl.style.width = `${pct}%`;
  }
  if (alertsBtn && "Notification" in window) {
    alertsBtn.classList.toggle("walkthrough-alert-glow", Notification.permission !== "granted");
  }

  positionWalkthroughCard(step);
  // Reposition once more after scrollIntoView settles
  setTimeout(() => {
    if (walkthroughState.active) positionWalkthroughCard(step);
  }, 240);
}

function startWalkthrough() {
  const overlay = document.getElementById("walkthrough-overlay");
  if (!overlay) return;
  // Detect whether any modal with a history entry is open so popstate settles before spotlight opens
  const hadOpenModal = Boolean(
    !document.getElementById("settings-modal")?.classList.contains("hidden") ||
    !document.getElementById("recipe-modal")?.classList.contains("hidden") ||
    !document.getElementById("editor-modal")?.classList.contains("hidden") ||
    !document.getElementById("auth-modal")?.classList.contains("hidden") ||
    !document.getElementById("sync-merge-modal")?.classList.contains("hidden")
  );
  // Close any open modal/dropdown so spotlight targets real UI cleanly
  closeViewDropdown();
  closeSettingsModal({ restoreFocus: false });
  closeRecipeModal({ restoreFocus: false });
  closeEditorModal({ restoreFocus: false });
  closeAuthModal({ restoreFocus: false });
  closeSyncMergeModal();

  const openTourNow = () => {
    const resolved = getResolvedTourSteps();
    if (!resolved.length) return;
    walkthroughState.steps = resolved;
    walkthroughState.index = 0;
    walkthroughState.active = true;
    overlay.classList.remove("hidden");
    pushOverlayHistory("walkthrough");
    renderWalkthroughStep();
  };

  if (hadOpenModal) {
    setTimeout(openTourNow, 180);
  } else {
    openTourNow();
  }
}

function closeWalkthrough({ markDone = true, fromPopstate = false } = {}) {
  const overlay = document.getElementById("walkthrough-overlay");
  if (!overlay || overlay.classList.contains("hidden")) return;
  const completedAllSteps =
    walkthroughState.steps.length > 0 && walkthroughState.index >= walkthroughState.steps.length - 1;
  walkthroughState.active = false;
  overlay.classList.add("hidden");
  popOverlayHistory("walkthrough", fromPopstate);
  if (markDone) {
    try {
      localStorage.setItem(WALKTHROUGH_KEY, "1");
    } catch (_) {}
  }
  // After completing the initial walkthrough as a Guest, suggest creating an account + selfie avatar!
  if (completedAllSteps && !authState.user && !fromPopstate && typeof openAuthModal === "function") {
    setTimeout(() => {
      openAuthModal();
      const signupTab = document.querySelector('[data-auth-tab="signup"]');
      if (signupTab) signupTab.click();
      showToast("Create a free account to sync recipes, upload a selfie avatar & join Worldchat!");
    }, 280);
  }
}

function maybeStartFirstRunWalkthrough() {
  try {
    if (localStorage.getItem(WALKTHROUGH_KEY)) return;
  } catch (_) {
    return;
  }
  setTimeout(() => {
    if (!getTopOpenModalEl() && !introActive) {
      startWalkthrough();
    }
  }, 280);
}

/* ---------------------------------------------------------
   12.7 MILESTONE 5: FIREBASE AUTH & FIRESTORE CLOUD SYNC
   --------------------------------------------------------- */
const authState = {
  configured: false,
  ready: false,
  user: null,
  syncing: false,
  lastSyncedAt: null,
  mode: "signin", // "signin" | "signup"
  pendingMerge: null // { uid, cloudProfile, cloudRecipes }
};

let cloudProfileSyncTimer = null;

function getUserInitials(user) {
  const source = (user?.displayName || user?.email || "C").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function formatLastSynced(ts) {
  if (!ts) return "Synced just now";
  const d = new Date(ts);
  return `Synced ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

function updateAccountUI() {
  const user = authState.user;
  const initials = user ? getUserInitials(user) : "";

  // Top Header Account Chip
  const chipAvatar = document.getElementById("account-btn-avatar");
  const chipInitials = document.getElementById("account-btn-initials");
  const chipIcon = document.getElementById("account-btn-icon");
  const syncDot = document.getElementById("account-sync-dot");

  if (user) {
    chipIcon?.classList.add("hidden");
    if (user.photoURL && chipAvatar) {
      chipAvatar.src = user.photoURL;
      chipAvatar.classList.remove("hidden");
      chipInitials?.classList.add("hidden");
    } else {
      chipAvatar?.classList.add("hidden");
      if (chipInitials) {
        chipInitials.textContent = initials;
        chipInitials.classList.remove("hidden");
      }
    }
    if (syncDot) {
      syncDot.classList.remove("hidden");
      syncDot.classList.toggle("is-syncing", authState.syncing);
    }
  } else {
    chipAvatar?.classList.add("hidden");
    chipInitials?.classList.add("hidden");
    chipIcon?.classList.remove("hidden");
    syncDot?.classList.add("hidden");
  }

  // Settings Account Card
  const statusPill = document.getElementById("account-status-pill");
  const signedOutView = document.getElementById("account-signed-out-view");
  const signedInView = document.getElementById("account-signed-in-view");
  const signedOutHint = document.getElementById("account-signed-out-hint");

  if (user) {
    signedOutView?.classList.add("hidden");
    signedInView?.classList.remove("hidden");
    if (statusPill) {
      if (authState.approvalStatus === "pending" && !authState.isAdmin) {
        statusPill.textContent = "Pending Approval";
        statusPill.classList.remove("is-connected", "is-rejected");
        statusPill.classList.add("is-setup");
      } else if (authState.approvalStatus === "rejected" && !authState.isAdmin) {
        statusPill.textContent = "Not Approved";
        statusPill.classList.remove("is-connected", "is-setup");
        statusPill.classList.add("is-rejected");
      } else {
        statusPill.textContent = authState.syncing ? "Syncing..." : "Cloud Connected";
        statusPill.classList.add("is-connected");
        statusPill.classList.remove("is-setup", "is-rejected");
      }
    }
    const nameEl = document.getElementById("settings-account-name");
    const emailEl = document.getElementById("settings-account-email");
    const syncEl = document.getElementById("settings-sync-status");
    const lgAvatar = document.getElementById("settings-account-avatar");
    const lgInitials = document.getElementById("settings-account-initials");
    if (nameEl) nameEl.textContent = user.displayName || "Chef";
    if (emailEl) emailEl.textContent = user.email || "";
    if (syncEl) {
      syncEl.textContent = authState.syncing
        ? "Syncing with Firestore..."
        : formatLastSynced(authState.lastSyncedAt);
    }
    if (user.photoURL && lgAvatar) {
      lgAvatar.src = user.photoURL;
      lgAvatar.classList.remove("hidden");
      lgInitials?.classList.add("hidden");
    } else {
      lgAvatar?.classList.add("hidden");
      if (lgInitials) {
        lgInitials.textContent = initials;
        lgInitials.classList.remove("hidden");
      }
    }
  } else {
    signedOutView?.classList.remove("hidden");
    signedInView?.classList.add("hidden");
    if (statusPill) {
      statusPill.textContent = authState.configured ? "Guest Mode" : "Setup Needed";
      statusPill.classList.remove("is-connected");
      statusPill.classList.toggle("is-setup", !authState.configured);
    }
    if (signedOutHint) {
      signedOutHint.textContent = authState.configured
        ? "Sign in with Email to back up and sync your recipes, favorites, settings, and library choices across devices."
        : "Using Guest Mode locally. Connect your free Firebase Spark project in firebase-config.js (see FIREBASE_SETUP.md) to enable account login and cloud sync.";
    }
  }

  // Auth modal notice banner
  const unconfBanner = document.getElementById("auth-unconfigured-banner");
  if (unconfBanner) {
    unconfBanner.classList.toggle("hidden", authState.configured);
  }
}

function setAuthFeedback({ error = "", info = "" }) {
  const errEl = document.getElementById("auth-error");
  const infoEl = document.getElementById("auth-info");
  if (errEl) {
    errEl.textContent = error;
    errEl.classList.toggle("hidden", !error);
  }
  if (infoEl) {
    infoEl.textContent = info;
    infoEl.classList.toggle("hidden", !info);
  }
}

function setAuthMode(mode) {
  authState.mode = mode === "signup" ? "signup" : "signin";
  const isSignup = authState.mode === "signup";
  document.getElementById("auth-tab-signin")?.classList.toggle("active", !isSignup);
  document.getElementById("auth-tab-signup")?.classList.toggle("active", isSignup);
  document.getElementById("auth-tab-signin")?.setAttribute("aria-selected", String(!isSignup));
  document.getElementById("auth-tab-signup")?.setAttribute("aria-selected", String(isSignup));
  document.getElementById("auth-name-wrap")?.classList.toggle("hidden", !isSignup);
  const submitBtn = document.getElementById("auth-submit-btn");
  if (submitBtn) submitBtn.textContent = isSignup ? "Create Account" : "Sign In";
  const resetBtn = document.getElementById("auth-reset-btn");
  if (resetBtn) resetBtn.classList.toggle("hidden", isSignup);
  setAuthFeedback({});
}

function openAuthModal() {
  if (authState.user) {
    openSettingsModal();
    return;
  }
  closeViewDropdown();
  captureOverlayFocus("auth");
  setAuthFeedback({});
  updateAccountUI();
  const modal = document.getElementById("auth-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  pushOverlayHistory("auth");
  focusInitialOverlayElement(modal, "#close-auth-btn");
}

function closeAuthModal({ fromPopstate = false, restoreFocus = true } = {}) {
  const modal = document.getElementById("auth-modal");
  if (!modal || modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  popOverlayHistory("auth", fromPopstate);
  if (restoreFocus) restoreOverlayFocus("auth");
}

function openSyncMergeModal(localCount, cloudCount) {
  const modal = document.getElementById("sync-merge-modal");
  if (!modal) return;
  const desc = document.getElementById("sync-merge-desc");
  if (desc) {
    desc.textContent =
      cloudCount > 0
        ? `We found ${localCount} local ${localCount === 1 ? "dish" : "dishes"} on this device and ${cloudCount} in your cloud account. Merge them together or keep your cloud cookbook only?`
        : `We found ${localCount} local ${localCount === 1 ? "dish" : "dishes"} on this device and your cloud account is empty. Upload them to your account now?`;
  }
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  pushOverlayHistory("merge");
  focusInitialOverlayElement(modal, "#merge-local-btn");
}

function closeSyncMergeModal({ fromPopstate = false } = {}) {
  const modal = document.getElementById("sync-merge-modal");
  if (!modal || modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  popOverlayHistory("merge", fromPopstate);
}

function applyCloudProfile(profile) {
  if (!profile) return;
  if (profile.settings && typeof profile.settings === "object") {
    state.settings = { ...DEFAULT_SETTINGS, ...profile.settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
    applyTheme();
    applyAmbientFireSetting();
    applyLanguageSetting();
    syncSettingsControlsUI();
    if (typeof profile.settings.cookDarkMode === "boolean") {
      cookState.darkMode = profile.settings.cookDarkMode;
    }
  }
  if (profile.viewMode && VIEW_META[profile.viewMode]) {
    state.viewMode = profile.viewMode;
    localStorage.setItem(VIEW_MODE_KEY, state.viewMode);
    updateViewModeUI();
  }
  if (Array.isArray(profile.activeLibraries)) {
    state.activeLibraries = new Set(profile.activeLibraries);
    saveActiveLibraries();
    syncLibraryCheckboxesUI();
    updateLibraryBadge();
  }
}

function syncLibraryCheckboxesUI() {
  document.querySelectorAll("#library-dropdown-menu input[data-lib-id]").forEach((cb) => {
    cb.checked = state.activeLibraries.has(cb.dataset.libId);
  });
}

function scheduleCloudProfileSync() {
  if (!authState.user || !isUserApproved() || !window.FireRecipeCloud?.isConfigured()) return;
  clearTimeout(cloudProfileSyncTimer);
  cloudProfileSyncTimer = setTimeout(async () => {
    if (!authState.user) return;
    try {
      authState.syncing = true;
      updateAccountUI();
      await window.FireRecipeCloud.pushProfile(authState.user.uid, {
        email: authState.user.email || "",
        displayName: authState.user.displayName || "",
        photoURL: authState.user.photoURL || "",
        settings: state.settings,
        viewMode: state.viewMode,
        activeLibraries: Array.from(state.activeLibraries)
      });
      authState.lastSyncedAt = Date.now();
    } catch (_) {
      showToast("Cloud sync paused — changes saved locally.");
    } finally {
      authState.syncing = false;
      updateAccountUI();
    }
  }, 400);
}

async function syncRecipeUpsertToCloud(recipe) {
  if (!authState.user || !isUserApproved() || !window.FireRecipeCloud?.isConfigured() || !recipe) return;
  try {
    authState.syncing = true;
    updateAccountUI();
    const res = await window.FireRecipeCloud.upsertRecipeDoc(authState.user.uid, recipe);
    authState.lastSyncedAt = Date.now();
    if (res?.skippedPhoto) {
      showToast("Dish synced (photo was too large for cloud doc).");
    }
  } catch (_) {
    showToast("Saved locally — cloud sync will retry later.");
  } finally {
    authState.syncing = false;
    updateAccountUI();
  }
}

async function syncRecipeDeleteToCloud(recipeId) {
  if (!authState.user || !isUserApproved() || !window.FireRecipeCloud?.isConfigured() || !recipeId) return;
  try {
    authState.syncing = true;
    updateAccountUI();
    await window.FireRecipeCloud.deleteRecipeDoc(authState.user.uid, recipeId);
    authState.lastSyncedAt = Date.now();
  } catch (_) {
  } finally {
    authState.syncing = false;
    updateAccountUI();
  }
}

async function syncBatchRecipesToCloud(recipes) {
  if (!authState.user || !isUserApproved() || !window.FireRecipeCloud?.isConfigured() || !recipes?.length) return;
  try {
    authState.syncing = true;
    updateAccountUI();
    const res = await window.FireRecipeCloud.batchUploadRecipes(authState.user.uid, recipes);
    authState.lastSyncedAt = Date.now();
    if (res?.skippedPhotos > 0) {
      showToast(`Synced (${res.skippedPhotos} oversized photo${res.skippedPhotos === 1 ? "" : "s"} skipped).`);
    }
  } catch (_) {
    showToast("Cloud upload failed — dishes remain saved locally.");
  } finally {
    authState.syncing = false;
    updateAccountUI();
  }
}

function getRecipesSignature(list) {
  return (list || []).map((r) => `${r.id}:${r.title}`).sort().join("|");
}

function hasCustomLocalDishes(localRecipes) {
  const starterIds = new Set(STARTER_RECIPES.map((s) => s.id));
  if (localRecipes.length !== STARTER_RECIPES.length) return true;
  return localRecipes.some((r) => !starterIds.has(r.id));
}

async function handleCloudUserChange(user, { isInitial = false } = {}) {
  authState.user = user;
  authState.syncing = Boolean(user);
  updateAccountUI();

  if (!user) {
    authState.syncing = false;
    authState.lastSyncedAt = null;
    updateAccountUI();
    return;
  }

  try {
    const { profile, recipes: cloudRecipes } = await window.FireRecipeCloud.pullUserCloudData(user.uid);
    const localRecipes = state.recipes || [];

    const cloudIds = new Set(cloudRecipes.map((r) => r.id));
    const localOnly = localRecipes.filter((r) => !cloudIds.has(r.id));
    const shouldPromptMerge =
      !isInitial &&
      localRecipes.length > 0 &&
      (cloudRecipes.length === 0 ? hasCustomLocalDishes(localRecipes) : localOnly.length > 0);

    if (shouldPromptMerge) {
      authState.pendingMerge = { uid: user.uid, profile, cloudRecipes };
      authState.syncing = false;
      updateAccountUI();
      openSyncMergeModal(localOnly.length || localRecipes.length, cloudRecipes.length);
      return;
    }

    if (cloudRecipes.length > 0) {
      applyCloudProfile(profile);
      state.recipes = cloudRecipes;
      saveRecipes();
      renderRecipeGrid();
      updateBackupStats();
    } else if (localRecipes.length > 0) {
      // Brand new cloud account — silently seed initial local dishes
      await window.FireRecipeCloud.batchUploadRecipes(user.uid, localRecipes);
      await window.FireRecipeCloud.pushProfile(user.uid, {
        email: user.email || "",
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
        settings: state.settings,
        viewMode: state.viewMode,
        activeLibraries: Array.from(state.activeLibraries)
      });
    }
    authState.lastSyncedAt = Date.now();
  } catch (_) {
    showToast("Couldn't sync with cloud — using local copy.");
  } finally {
    authState.syncing = false;
    updateAccountUI();
  }
}

async function resolveMergeChoice(mergeLocal) {
  const pending = authState.pendingMerge;
  authState.pendingMerge = null;
  closeSyncMergeModal();
  if (!pending || !authState.user) return;

  authState.syncing = true;
  updateAccountUI();
  try {
    if (mergeLocal) {
      const byId = new Map();
      pending.cloudRecipes.forEach((r) => byId.set(r.id, r));
      state.recipes.forEach((r) => {
        if (!byId.has(r.id)) byId.set(r.id, r);
      });
      state.recipes = Array.from(byId.values());
      saveRecipes();
      await window.FireRecipeCloud.batchUploadRecipes(pending.uid, state.recipes);
      await window.FireRecipeCloud.pushProfile(pending.uid, {
        email: authState.user.email || "",
        displayName: authState.user.displayName || "",
        photoURL: authState.user.photoURL || "",
        settings: state.settings,
        viewMode: state.viewMode,
        activeLibraries: Array.from(state.activeLibraries)
      });
      showToast(`Merged ${state.recipes.length} dishes to your account!`);
    } else {
      applyCloudProfile(pending.profile);
      state.recipes = pending.cloudRecipes.length ? pending.cloudRecipes : JSON.parse(JSON.stringify(STARTER_RECIPES));
      saveRecipes();
      showToast("Loaded your cloud cookbook.");
    }
    authState.lastSyncedAt = Date.now();
    renderRecipeGrid();
    updateBackupStats();
  } catch (_) {
    showToast("Sync interrupted — try Sync Now in Settings.");
  } finally {
    authState.syncing = false;
    updateAccountUI();
  }
}

function setupAccountAndTourEvents() {
  // Walkthrough controls
  document.getElementById("walkthrough-enable-alerts-btn")?.addEventListener("click", () => {
    getAlarmAudioContext();
    if (!("Notification" in window)) {
      showToast("Notifications aren't supported on this browser.");
      return;
    }
    Notification.requestPermission().then((perm) => {
      const lbl = document.getElementById("walkthrough-enable-alerts-label");
      const btn = document.getElementById("walkthrough-enable-alerts-btn");
      if (perm === "granted") {
        if (lbl) lbl.textContent = "Timer Notifications Enabled ✓";
        if (btn) btn.disabled = true;
        showToast("Timer notifications enabled!");
      } else {
        showToast("Notifications blocked — loud in-app alarm still works!");
      }
    });
  });
  document.getElementById("replay-walkthrough-btn")?.addEventListener("click", startWalkthrough);

  // Desktop Header Cook Button
  document.getElementById("desktop-cook-btn")?.addEventListener("click", () => {
    getAlarmAudioContext();
    if (cookState.sessions.length > 0) {
      openCookMode(null);
    } else if (state.recipes.length > 0) {
      openCookMode(state.recipes[0]);
      showToast(`Started cooking "${state.recipes[0].title}"`);
    } else {
      showToast("Open any dish to start Cook Mode.");
    }
  });

  // Urgent Full-Screen Alarm Controls — take user STRAIGHT into the ongoing dish inside Cook Assistant!
  document.getElementById("alarm-stop-all-btn")?.addEventListener("click", () => {
    const firstAlert = getUnacknowledgedDoneTimers()[0];
    const targetRecipe = firstAlert?.session?.recipe || null;
    getUnacknowledgedDoneTimers().forEach(({ timer }) => {
      timer.acknowledged = true;
    });
    saveCookState();
    syncAlarmLoopAndOverlay();
    renderCookSessionTabs();
    renderCookDoneBanner();
    renderCookTimersBar();
    updateDockCookBadge();
    if (targetRecipe) {
      openCookMode(targetRecipe);
      showToast(`Opened ${targetRecipe.title} in Cook Assistant.`);
    } else {
      showToast("Alarm stopped.");
    }
  });

  document.getElementById("alarm-snooze-all-btn")?.addEventListener("click", () => {
    const firstAlert = getUnacknowledgedDoneTimers()[0];
    const targetRecipe = firstAlert?.session?.recipe || null;
    getUnacknowledgedDoneTimers().forEach(({ timer }) => {
      timer.remainingSec = 120;
      timer.endAt = Date.now() + 120 * 1000;
      timer.done = false;
      timer.acknowledged = false;
      timer.running = true;
    });
    saveCookState();
    ensureCookTimerLoop();
    syncAlarmLoopAndOverlay();
    syncWakeLock();
    renderCookSessionTabs();
    renderCookDoneBanner();
    renderCookTimersBar();
    updateDockCookBadge();
    if (targetRecipe) openCookMode(targetRecipe);
    showToast("Snoozed for +2 min.");
  });
  document.getElementById("walkthrough-skip-btn")?.addEventListener("click", () => closeWalkthrough({ markDone: true }));
  document.getElementById("walkthrough-back-btn")?.addEventListener("click", () => {
    if (walkthroughState.index > 0) {
      walkthroughState.index -= 1;
      renderWalkthroughStep();
    }
  });
  document.getElementById("walkthrough-next-btn")?.addEventListener("click", () => {
    if (walkthroughState.index < walkthroughState.steps.length - 1) {
      walkthroughState.index += 1;
      renderWalkthroughStep();
    } else {
      closeWalkthrough({ markDone: true });
      showToast("You're all set — happy cooking!");
    }
  });
  window.addEventListener("resize", () => {
    if (walkthroughState.active) {
      walkthroughState.steps = getResolvedTourSteps();
      walkthroughState.index = Math.min(walkthroughState.index, Math.max(0, walkthroughState.steps.length - 1));
      renderWalkthroughStep();
    }
  });

  // Account & Auth Modal controls
  document.getElementById("account-btn")?.addEventListener("click", openAuthModal);
  document.getElementById("open-auth-btn")?.addEventListener("click", () => {
    closeSettingsModal({ restoreFocus: false });
    setTimeout(openAuthModal, 180);
  });
  document.getElementById("close-auth-btn")?.addEventListener("click", () => closeAuthModal());
  // Safe backdrop dismissal wired via bindSafeBackdropClose() in setupV24Events()
  document.getElementById("auth-tab-signin")?.addEventListener("click", () => setAuthMode("signin"));
  document.getElementById("auth-tab-signup")?.addEventListener("click", () => setAuthMode("signup"));

  document.getElementById("google-signin-btn")?.addEventListener("click", async () => {
    if (!window.FireRecipeCloud?.isConfigured()) {
      setAuthFeedback({ error: "Firebase isn't configured yet. Add your Spark config in firebase-config.js (see FIREBASE_SETUP.md)." });
      return;
    }
    setAuthFeedback({});
    try {
      await window.FireRecipeCloud.signInWithGoogle();
      closeAuthModal({ restoreFocus: false });
      showToast("Signed in with Google!");
    } catch (err) {
      setAuthFeedback({ error: err.message });
    }
  });

  document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!window.FireRecipeCloud?.isConfigured()) {
      setAuthFeedback({ error: "Firebase isn't configured yet. Add your Spark config in firebase-config.js (see FIREBASE_SETUP.md)." });
      return;
    }
    const email = document.getElementById("auth-email-input")?.value.trim() || "";
    const password = document.getElementById("auth-password-input")?.value || "";
    const name = document.getElementById("auth-name-input")?.value.trim() || "";
    const submitBtn = document.getElementById("auth-submit-btn");

    if (!email || !password) {
      setAuthFeedback({ error: "Please enter both email and password." });
      return;
    }
    setAuthFeedback({});
    if (submitBtn) submitBtn.disabled = true;
    try {
      if (authState.mode === "signup") {
        await window.FireRecipeCloud.signUpWithEmail(email, password, name);
        showToast("Account created! Syncing your cookbook...");
      } else {
        await window.FireRecipeCloud.signInWithEmail(email, password);
        showToast("Welcome back!");
      }
      closeAuthModal({ restoreFocus: false });
    } catch (err) {
      setAuthFeedback({ error: err.message });
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById("auth-reset-btn")?.addEventListener("click", async () => {
    if (!window.FireRecipeCloud?.isConfigured()) {
      setAuthFeedback({ error: "Firebase isn't configured yet." });
      return;
    }
    const email = document.getElementById("auth-email-input")?.value.trim() || "";
    if (!email) {
      setAuthFeedback({ error: "Enter your email above first, then tap Forgot password." });
      return;
    }
    try {
      await window.FireRecipeCloud.sendPasswordReset(email);
      setAuthFeedback({ info: `Password reset email sent to ${email}.` });
    } catch (err) {
      setAuthFeedback({ error: err.message });
    }
  });

  // Sync Merge Modal
  document.getElementById("close-merge-btn")?.addEventListener("click", () => resolveMergeChoice(false));
  document.getElementById("merge-local-btn")?.addEventListener("click", () => resolveMergeChoice(true));
  document.getElementById("use-cloud-only-btn")?.addEventListener("click", () => resolveMergeChoice(false));

  // Settings Signed-In Actions
  document.getElementById("sync-now-btn")?.addEventListener("click", async () => {
    if (!authState.user || !window.FireRecipeCloud?.isConfigured()) return;
    authState.syncing = true;
    updateAccountUI();
    try {
      await window.FireRecipeCloud.batchUploadRecipes(authState.user.uid, state.recipes);
      await window.FireRecipeCloud.pushProfile(authState.user.uid, {
        email: authState.user.email || "",
        displayName: authState.user.displayName || "",
        photoURL: authState.user.photoURL || "",
        settings: state.settings,
        viewMode: state.viewMode,
        activeLibraries: Array.from(state.activeLibraries)
      });
      authState.lastSyncedAt = Date.now();
      showToast("All dishes & settings synced!");
    } catch (_) {
      showToast("Sync failed — check your connection.");
    } finally {
      authState.syncing = false;
      updateAccountUI();
    }
  });

  document.getElementById("sign-out-btn")?.addEventListener("click", async () => {
    try {
      await window.FireRecipeCloud?.signOutUser();
      resetAppToFoundationState();
      showToast("Signed out — reset to Guest foundation state.");
    } catch (_) {
      showToast("Couldn't sign out right now.");
    }
  });
}

async function initFirebaseCloudSync() {
  const start = async () => {
    const cloud = window.FireRecipeCloud;
    if (!cloud) {
      authState.configured = false;
      authState.ready = true;
      updateAccountUI();
      return;
    }
    try {
      const res = await cloud.init(handleCloudUserChange);
      authState.configured = Boolean(res?.configured);
      authState.ready = true;
      updateAccountUI();
    } catch (_) {
      authState.configured = cloud.isConfigured();
      authState.ready = true;
      updateAccountUI();
    }
  };

  if (window.FireRecipeCloud) {
    start();
  } else {
    window.addEventListener("firerecipe:cloud-ready", start, { once: true });
    // Safety fallback if module fails to load offline
    setTimeout(() => {
      if (!authState.ready) {
        authState.configured = false;
        authState.ready = true;
        updateAccountUI();
      }
    }, 1500);
  }
}

/* ---------------------------------------------------------
   12.8 MILESTONE 6: COMMUNITY COOKBOOK & ADMIN STUDIO
   --------------------------------------------------------- */
const APP_CONFIG_CACHE_KEY = "fireRecipe_appConfig_v1";
const STARTERS_CACHE_KEY = "fireRecipe_remoteStarters_v1";

const DEFAULT_APP_CONFIG = {
  announcement: "",
  announcementEnabled: false,
  communityPostingEnabled: true,
  disabledLibraries: []
};

let editorContext = { mode: "personal", targetId: null }; // "personal" | "community" | "starter"
let remoteAppConfig = { ...DEFAULT_APP_CONFIG };
let remoteStarterRecipes = [];

const communityState = {
  posts: [],
  sortBy: "newest",
  loading: false,
  loadingMore: false,
  loadedOnce: false,
  nextCursor: null,
  hasMore: false,
  likedIds: new Set(),
  error: "",
  openPost: null,
  pendingReportPost: null
};

const adminState = {
  activeTab: "users",
  userFilter: "pending",
  users: [],
  reports: [],
  starters: []
};

authState.isAdmin = false;
authState.approvalStatus = "approved"; // "approved" | "pending" | "rejected"

function isUserApproved() {
  if (!authState.user) return false;
  if (authState.isAdmin) return true;
  return authState.approvalStatus === "approved";
}

function openPendingApprovalModal(status = "pending") {
  const modal = document.getElementById("pending-approval-modal");
  if (!modal) return;
  const badge = document.getElementById("pending-status-badge");
  const title = document.getElementById("pending-approval-title");
  const desc = document.getElementById("pending-approval-desc");
  const checkBtn = document.getElementById("pending-check-btn");
  const isRejected = status === "rejected";
  if (badge) {
    badge.textContent = isRejected ? "Not Approved" : "Pending Approval";
    badge.classList.toggle("is-rejected", isRejected);
    badge.classList.toggle("is-setup", !isRejected);
  }
  if (title) title.textContent = isRejected ? "Account Not Approved" : "Waiting for Admin Approval";
  if (desc) {
    desc.textContent = isRejected
      ? "The FireRecipe admin did not approve this sign-up request. You can continue using FireRecipe locally in Guest Mode."
      : "Your account request has been received! Until the FireRecipe admin approves your sign-up, you can keep cooking in Guest Mode locally. Cloud Sync & Community posting unlock automatically once approved.";
  }
  if (checkBtn) checkBtn.classList.toggle("hidden", isRejected);
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  pushOverlayHistory("pending");
  focusInitialOverlayElement(modal, isRejected ? "#pending-guest-btn" : "#pending-check-btn");
}

function closePendingApprovalModal({ fromPopstate = false } = {}) {
  const modal = document.getElementById("pending-approval-modal");
  if (!modal || modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  popOverlayHistory("pending", fromPopstate);
}

function loadCachedAppConfig() {
  try {
    const raw = localStorage.getItem(APP_CONFIG_CACHE_KEY);
    if (raw) return { ...DEFAULT_APP_CONFIG, ...JSON.parse(raw) };
  } catch (_) {}
  return { ...DEFAULT_APP_CONFIG };
}

function applyGlobalAppConfig(cfg) {
  remoteAppConfig = { ...DEFAULT_APP_CONFIG, ...(cfg || {}) };
  try {
    localStorage.setItem(APP_CONFIG_CACHE_KEY, JSON.stringify(remoteAppConfig));
  } catch (_) {}

  const bar = document.getElementById("global-announcement-bar");
  const textEl = document.getElementById("global-announcement-text");
  const showBanner = Boolean(remoteAppConfig.announcementEnabled && String(remoteAppConfig.announcement || "").trim());
  if (bar && textEl) {
    textEl.textContent = String(remoteAppConfig.announcement || "").trim();
    bar.classList.toggle("hidden", !showBanner);
  }

  // Respect globally disabled recipe libraries if set by Admin
  if (Array.isArray(remoteAppConfig.disabledLibraries) && remoteAppConfig.disabledLibraries.length) {
    let changed = false;
    remoteAppConfig.disabledLibraries.forEach((id) => {
      if (state.activeLibraries.has(id)) {
        state.activeLibraries.delete(id);
        changed = true;
      }
    });
    if (changed) {
      saveActiveLibraries();
      syncLibraryCheckboxesUI();
      updateLibraryBadge();
    }
  }
}

function updateAdminVisibilityUI() {
  const card = document.getElementById("admin-studio-settings-card");
  if (card) card.classList.toggle("hidden", !authState.isAdmin);
}

async function refreshAdminStatus() {
  if (!authState.user || !window.FireRecipeCloud?.checkIsAdmin) {
    authState.isAdmin = false;
    updateAdminVisibilityUI();
    return;
  }
  try {
    authState.isAdmin = await window.FireRecipeCloud.checkIsAdmin(authState.user.uid);
  } catch (_) {
    authState.isAdmin = false;
  }
  updateAdminVisibilityUI();
  if (typeof updateAdminAlertDots === "function") {
    updateAdminAlertDots();
  }
  if (authState.isAdmin && typeof loadAdminReviewQueue === "function") {
    loadAdminReviewQueue({ notify: true });
  }
}

function formatCommunityError(err) {
  const code = err?.code || "";
  const msg = String(err?.message || "");
  if (code || msg) console.warn("[FireRecipe Community]", code, msg, err);
  if (!window.FireRecipeCloud?.isConfigured()) {
    return "Firebase isn't connected yet. Add your project keys in firebase-config.js to load community dishes.";
  }
  if (code === "permission-denied" || msg.toLowerCase().includes("insufficient permissions")) {
    return "Permission denied by Firestore rules. Verify your account is approved and latest firestore.rules are published.";
  }
  return msg || "Couldn't load community dishes right now. Try refreshing.";
}

function getFilteredCommunityPosts() {
  const query = (communityState.searchQuery || "").trim().toLowerCase();
  const list = [...communityState.posts];
  // Featured posts float cleanly to the top within the loaded page
  list.sort((a, b) => {
    if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
      return a.isFeatured ? -1 : 1;
    }
    if (communityState.sortBy === "popular") {
      return (b.likesCount || 0) - (a.likesCount || 0);
    }
    if (communityState.sortBy === "oldest") {
      return (a.createdAtMs || 0) - (b.createdAtMs || 0);
    }
    return (b.createdAtMs || 0) - (a.createdAtMs || 0);
  });

  if (!query) return list;
  return list.filter((p) => {
    const hay = `${p.title || ""} ${p.description || ""} ${p.authorName || ""} ${p.category || ""} ${(p.tags || []).join(" ")} ${(p.ingredients || []).map((i) => i.name).join(" ")}`.toLowerCase();
    return hay.includes(query);
  });
}

function renderCommunityGrid(gridEl, emptyEl, countEl, loadMoreWrap) {
  emptyEl.classList.add("hidden");

  if (communityState.loading && communityState.posts.length === 0) {
    countEl.textContent = "Loading...";
    loadMoreWrap?.classList.add("hidden");
    gridEl.innerHTML = `<div class="community-error-box liquid-glass"><h3>Loading Community Cookbook...</h3><p>Fetching dishes shared by FireRecipe cooks.</p></div>`;
    return;
  }

  if (communityState.error && communityState.posts.length === 0) {
    countEl.textContent = "Community";
    loadMoreWrap?.classList.add("hidden");
    gridEl.innerHTML = `
      <div class="community-error-box liquid-glass">
        <h3>Community Cookbook</h3>
        <p>${escapeHtml(communityState.error)}</p>
        <button type="button" class="glass-btn" id="comm-retry-btn">Try Again</button>
      </div>
    `;
    document.getElementById("comm-retry-btn")?.addEventListener("click", () => loadCommunityFeed({ reset: true }));
    return;
  }

  const filtered = getFilteredCommunityPosts();
  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "post" : "posts"}`;

  if (loadMoreWrap) {
    loadMoreWrap.classList.toggle("hidden", !communityState.hasMore);
    const btn = document.getElementById("community-load-more-btn");
    if (btn) {
      btn.disabled = communityState.loadingMore;
      btn.textContent = communityState.loadingMore ? "Loading..." : "Load More Dishes";
    }
  }

  const noteEl = document.getElementById("community-status-note");
  if (noteEl) {
    noteEl.textContent =
      remoteAppConfig.communityPostingEnabled === false
        ? "Posting paused"
        : `${communityState.posts.length} loaded`;
  }

  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="community-error-box liquid-glass">
        <h3>No community dishes yet</h3>
        <p>Open any of your recipes and tap <strong>Share to Community</strong> to be the first chef featured here!</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = filtered
    .map((post) => {
      const totalMins = (post.prepMinutes || 0) + (post.cookMinutes || 0);
      const photoSrc = post.photo || DEFAULT_COVER;
      const isLiked = communityState.likedIds.has(post.id);
      const currentServings = getEffectiveServings(post);
      const isScaled = currentServings !== post.servings;
      const nutritionHtml = state.settings.showCardNutrition
        ? renderNutritionTableHtml(post.nutrition)
        : "";

      return `
        <article
          class="recipe-card liquid-glass"
          data-recipe-id="${escapeHtml(post.id)}"
          tabindex="0"
          role="button"
          aria-label="Open community dish ${escapeHtml(post.title)}"
        >
          <div class="card-cover">
            <span class="card-category-tag">${escapeHtml(post.category || "Dish")}</span>
            ${post.isFeatured ? `<span class="community-featured-pill">${ICONS.pin} Featured</span>` : ""}
            <button
              type="button"
              class="fav-btn community-like-btn ${isLiked ? "is-liked" : ""}"
              data-comm-like-id="${escapeHtml(post.id)}"
              aria-label="${isLiked ? "Unlike dish" : "Like dish"}"
              title="Like dish"
            >
              ${isLiked ? ICONS.heartFilled : ICONS.heartOutline}
              <span>${post.likesCount || 0}</span>
            </button>
            <img
              src="${escapeHtml(photoSrc)}"
              alt="${escapeHtml(post.title)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='assets/default-dish.svg';"
            />
          </div>

          <div class="card-body">
            <div class="community-meta-line">
              ${(() => {
                const aName = post.authorName || "FireRecipe Chef";
                const aInit = aName.slice(0, 2).toUpperCase();
                const aAv = post.authorPhotoURL
                  ? `<img class="community-author-avatar" src="${escapeHtml(post.authorPhotoURL)}" alt="" />`
                  : `<span class="community-author-avatar">${escapeHtml(aInit)}</span>`;
                return `<button type="button" class="community-author-badge" data-open-chef-uid="${escapeHtml(post.authorUid || "")}" data-open-chef-name="${escapeHtml(aName)}" data-open-chef-photo="${escapeHtml(post.authorPhotoURL || "")}">${aAv}<span>by ${escapeHtml(aName)}</span></button>`;
              })()}
              ${post.createdAtMs ? `<span class="community-date-badge">• ${escapeHtml(new Date(post.createdAtMs).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }))}</span>` : ""}
            </div>
            <h2 class="card-title">${escapeHtml(post.title)}</h2>
            <p class="card-desc">${escapeHtml(post.description || "")}</p>

            ${nutritionHtml}
            ${
              state.settings.showCardNutrition && post.nutrition?.kcal
                ? `<div class="compact-nutri-row"><span>${Math.round(post.nutrition.kcal)} kcal</span>${post.nutrition.protein ? `<span>${Math.round(post.nutrition.protein)}g pro</span>` : ""}${post.nutrition.fat ? `<span>${Math.round(post.nutrition.fat)}g fat</span>` : ""}</div>`
                : ""
            }

            <div class="card-meta community-card-footer">
              <div class="meta-left">
                <span class="meta-chip-inline">${ICONS.clock} ${totalMins}m</span>
                <span class="compact-servings-pill">${post.servings || currentServings} ${(post.servings || currentServings) === 1 ? "serving" : "servings"}</span>
                <div class="card-servings-stepper ${isScaled ? "is-scaled" : ""}">
                  <button type="button" class="card-step-btn" data-card-scale="-1" data-target-id="${escapeHtml(post.id)}" aria-label="Decrease servings">−</button>
                  <span class="card-servings-text">${currentServings} ${currentServings === 1 ? "serving" : "servings"}</span>
                  <button type="button" class="card-step-btn" data-card-scale="1" data-target-id="${escapeHtml(post.id)}" aria-label="Increase servings">＋</button>
                </div>
              </div>
              <button
                type="button"
                class="glass-btn glass-btn-sm community-save-btn"
                data-comm-save-id="${escapeHtml(post.id)}"
                title="Save copy to your cookbook"
              >
                ${ICONS.bookmark} <span>Save</span>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadCommunityFeed({ reset = false } = {}) {
  if (!window.FireRecipeCloud?.fetchCommunityPosts) return;
  if (reset) {
    communityState.loading = true;
    communityState.error = "";
    communityState.nextCursor = null;
    communityState.hasMore = false;
  } else {
    if (!communityState.hasMore || communityState.loadingMore) return;
    communityState.loadingMore = true;
  }
  if (state.activeCategory === "Community") renderRecipeGrid();

  try {
    const res = await window.FireRecipeCloud.fetchCommunityPosts({
      sortBy: communityState.sortBy,
      pageSize: 20,
      cursor: reset ? null : communityState.nextCursor
    });
    if (reset) {
      communityState.posts = res.posts || [];
    } else {
      const seen = new Set(communityState.posts.map((p) => p.id));
      (res.posts || []).forEach((p) => {
        if (!seen.has(p.id)) communityState.posts.push(p);
      });
    }
    communityState.nextCursor = res.nextCursor || null;
    communityState.hasMore = Boolean(res.hasMore);
    communityState.loadedOnce = true;
    communityState.error = res.unconfigured
      ? "Connect Firebase in firebase-config.js to browse the Community Cookbook."
      : "";

    if (authState.user && res.posts?.length) {
      const newLiked = await window.FireRecipeCloud.fetchUserLikedPostIds(
        authState.user.uid,
        res.posts.map((p) => p.id)
      );
      if (reset) communityState.likedIds = newLiked;
      else newLiked.forEach((id) => communityState.likedIds.add(id));
    } else if (reset) {
      communityState.likedIds = new Set();
    }
  } catch (err) {
    communityState.error = formatCommunityError(err);
    communityState.loadedOnce = true;
  } finally {
    communityState.loading = false;
    communityState.loadingMore = false;
    if (state.activeCategory === "Community") renderRecipeGrid();
  }
}

async function handlePublishToCommunity(recipe) {
  if (!authState.user) {
    closeRecipeModal({ restoreFocus: false });
    setTimeout(openAuthModal, 180);
    showToast("Sign in to share dishes with the community.");
    return;
  }
  if (!isUserApproved()) {
    closeRecipeModal({ restoreFocus: false });
    setTimeout(() => openPendingApprovalModal(authState.approvalStatus), 180);
    return;
  }
  if (remoteAppConfig.communityPostingEnabled === false && !authState.isAdmin) {
    showToast("Community posting is temporarily paused by admin.");
    return;
  }
  try {
    const isAutoFilled = Boolean(recipe.isAutoFilled || recipe.sourceOrigin === "library");
    if (isAutoFilled && !authState.isAdmin) {
      await window.FireRecipeCloud.submitAutoFilledForReview(authState.user, recipe);
      showToast("Auto-filled dish sent to Admin Studio for verification!");
      return;
    }
    const res = await window.FireRecipeCloud.publishCommunityPost(authState.user, recipe);
    showToast(
      res.updated
        ? "Updated your post on Community!"
        : res.skippedPhoto
        ? "Shared to Community (large photo skipped)."
        : "Shared to the Community Cookbook!"
    );
    await loadCommunityFeed({ reset: true });
    if (state.openRecipeId === recipe.id) renderRecipeModal();
  } catch (err) {
    showToast(formatCommunityError(err));
  }
}

function saveCommunityPostToLocal(post) {
  if (!requireRegisteredAccount("save community dishes")) return;
  const clone = {
    id: `rec-comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: post.title,
    description: post.description || "",
    category: post.category || "Dinner",
    tags: Array.isArray(post.tags) ? [...post.tags] : [post.category || "Dinner"],
    prepMinutes: Number(post.prepMinutes) || 0,
    cookMinutes: Number(post.cookMinutes) || 0,
    servings: Number(post.servings) || 2,
    favorite: false,
    photo: post.photo || "",
    nutrition: post.nutrition ? { ...post.nutrition } : null,
    ingredients: JSON.parse(JSON.stringify(post.ingredients || [])),
    steps: JSON.parse(JSON.stringify(post.steps || []))
  };
  state.recipes.unshift(clone);
  if (saveRecipes()) {
    syncRecipeUpsertToCloud(clone);
    updateBackupStats();
    showToast(`Saved "${clone.title}" to your cookbook!`);
  }
}

async function handleCommunityLikeClick(postId) {
  if (!requireRegisteredAccount("like community dishes")) return;
  try {
    const res = await window.FireRecipeCloud.toggleCommunityLike(authState.user.uid, postId);
    if (res.liked) communityState.likedIds.add(postId);
    else communityState.likedIds.delete(postId);
    const post = communityState.posts.find((p) => p.id === postId);
    if (post) post.likesCount = res.likesCount;
    if (communityState.openPost && communityState.openPost.id === postId) {
      communityState.openPost.likesCount = res.likesCount;
      renderRecipeModal();
    }
    if (state.activeCategory === "Community") renderRecipeGrid();
  } catch (err) {
    showToast(formatCommunityError(err));
  }
}

async function handleAdminToggleFeatured(post) {
  if (!authState.isAdmin || !post) return;
  try {
    const nextFeatured = !post.isFeatured;
    await window.FireRecipeCloud.updateCommunityPostAsAdmin(post.id, { isFeatured: nextFeatured });
    post.isFeatured = nextFeatured;
    const listItem = communityState.posts.find((p) => p.id === post.id);
    if (listItem) listItem.isFeatured = nextFeatured;
    showToast(nextFeatured ? "Pinned as Featured!" : "Unpinned from Featured.");
    renderRecipeModal();
    if (state.activeCategory === "Community") renderRecipeGrid();
  } catch (err) {
    showToast(formatCommunityError(err));
  }
}

async function handleDeleteCommunityPost(postId) {
  try {
    await window.FireRecipeCloud.deleteCommunityPost(postId);
    communityState.posts = communityState.posts.filter((p) => p.id !== postId);
    communityState.likedIds.delete(postId);
    closeRecipeModal();
    if (state.activeCategory === "Community") renderRecipeGrid();
    showToast("Removed from Community Cookbook.");
  } catch (err) {
    showToast(formatCommunityError(err));
  }
}

async function handleCommunityEditorSave(postId, recipePayload) {
  try {
    await window.FireRecipeCloud.updateCommunityPostAsAdmin(postId, {
      title: recipePayload.title,
      description: recipePayload.description,
      category: recipePayload.category,
      tags: recipePayload.tags,
      prepMinutes: recipePayload.prepMinutes,
      cookMinutes: recipePayload.cookMinutes,
      servings: recipePayload.servings,
      ingredients: recipePayload.ingredients,
      steps: recipePayload.steps,
      nutrition: recipePayload.nutrition,
      photo: recipePayload.photo
    });
    editorContext = { mode: "personal", targetId: null };
    closeEditorModal();
    await loadCommunityFeed({ reset: true });
    showToast(`Updated community post "${recipePayload.title}".`);
  } catch (err) {
    showToast(formatCommunityError(err));
  }
}

async function handleStarterEditorSave(starterId, recipePayload) {
  try {
    const prev = adminState.starters.find((x) => x.id === starterId);
    const nextSortOrder =
      prev && Number.isFinite(Number(prev.sortOrder))
        ? Number(prev.sortOrder)
        : prev && Number.isFinite(Number(prev.order))
        ? Number(prev.order)
        : adminState.starters.length;
    const starter = {
      ...recipePayload,
      id: starterId,
      favorite: false,
      isFoundation: true,
      sortOrder: nextSortOrder,
      order: nextSortOrder + 1
    };
    await window.FireRecipeCloud.upsertStarterRecipe(starter);
    editorContext = { mode: "personal", targetId: null };
    closeEditorModal();
    await loadAdminStarters();
    if (remoteStarterRecipes.length) {
      applyRemoteStarterDishesToLibrary(remoteStarterRecipes);
    }
    showToast(`Saved & synced foundation dish "${starter.title}"!`);
  } catch (err) {
    showToast(formatCommunityError(err));
  }
}

/* Report Modal */
function openReportModal(post) {
  if (!requireRegisteredAccount("report a dish", { closeRecipeFirst: true })) return;
  communityState.pendingReportPost = post;
  const label = document.getElementById("report-post-label");
  if (label) label.textContent = `Report "${post.title}" for review by the FireRecipe admin.`;
  const noteInput = document.getElementById("report-note-input");
  if (noteInput) noteInput.value = "";
  const modal = document.getElementById("report-modal");
  modal?.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  pushOverlayHistory("report");
  focusInitialOverlayElement(modal, "#close-report-btn");
}

function closeReportModal({ fromPopstate = false } = {}) {
  const modal = document.getElementById("report-modal");
  if (!modal || modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  communityState.pendingReportPost = null;
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  popOverlayHistory("report", fromPopstate);
}

/* Admin Studio Modal */
function openAdminModal() {
  if (!authState.isAdmin) {
    showToast("Admin access required.");
    return;
  }
  closeSettingsModal({ restoreFocus: false });
  setTimeout(() => {
    const modal = document.getElementById("admin-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    pushOverlayHistory("admin");
    switchAdminTab(adminState.activeTab || "users");
    focusInitialOverlayElement(modal, "#close-admin-btn");
  }, 180);
}

function closeAdminModal({ fromPopstate = false } = {}) {
  const modal = document.getElementById("admin-modal");
  if (!modal || modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
  popOverlayHistory("admin", fromPopstate);
}

function switchAdminTab(tab) {
  adminState.activeTab = tab;
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    const active = btn.dataset.adminTab === tab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.getElementById("admin-panel-users")?.classList.toggle("hidden", tab !== "users");
  document.getElementById("admin-panel-review")?.classList.toggle("hidden", tab !== "review");
  document.getElementById("admin-panel-reports")?.classList.toggle("hidden", tab !== "reports");
  document.getElementById("admin-panel-chats")?.classList.toggle("hidden", tab !== "chats");
  document.getElementById("admin-panel-starters")?.classList.toggle("hidden", tab !== "starters");
  document.getElementById("admin-panel-config")?.classList.toggle("hidden", tab !== "config");

  if (tab === "users") loadAdminUsers();
  if (tab === "review" && typeof loadAdminReviewQueue === "function") loadAdminReviewQueue();
  if (tab === "reports") loadAdminReports();
  if (tab === "chats" && typeof loadAdminChats === "function") loadAdminChats();
  if (tab === "starters") loadAdminStarters();
  if (tab === "config") syncAdminConfigFormUI();
}

function updateAdminUsersPendingBadge() {
  const pendingCount = adminState.users.filter((u) => u.approvalStatus === "pending").length;
  const tabBtn = document.getElementById("admin-tab-users-btn");
  if (tabBtn) {
    tabBtn.innerHTML =
      pendingCount > 0
        ? `Users <span class="admin-pending-banner">${pendingCount}</span>`
        : "Users";
  }
}

function renderAdminUsersList() {
  const listEl = document.getElementById("admin-users-list");
  if (!listEl) return;
  const filter = adminState.userFilter || "pending";
  const rows = adminState.users.filter((u) => {
    if (filter === "all") return true;
    return u.approvalStatus === filter;
  });
  if (!rows.length) {
    listEl.innerHTML = `<div class="admin-empty-note">${
      filter === "pending"
        ? "No pending sign-ups — you're all caught up!"
        : `No ${escapeHtml(filter)} accounts found.`
    }</div>`;
    return;
  }
  listEl.innerHTML = rows
    .map((u) => {
      const status = u.approvalStatus || "approved";
      const chipCls = status === "pending" ? "is-pending" : status === "rejected" ? "is-rejected" : "is-approved";
      const isSelf = authState.user && u.uid === authState.user.uid;
      const dateStr = u.requestedAtMs
        ? new Date(u.requestedAtMs).toLocaleDateString([], { month: "short", day: "numeric" })
        : "";
      const initials = (u.displayName || "C").slice(0, 2).toUpperCase();
      const avatarHtml = u.photoURL
        ? `<img class="admin-user-avatar" src="${escapeHtml(u.photoURL)}" alt="" />`
        : `<span class="admin-user-avatar">${escapeHtml(initials)}</span>`;
      return `
        <div class="admin-list-row">
          <div class="admin-list-row-top">
            <div class="admin-user-lead">
              ${avatarHtml}
              <div>
                <strong>${escapeHtml(u.displayName)}${isSelf ? " (You)" : ""}</strong>
                <small>${escapeHtml(u.email || u.uid)}${dateStr ? ` • ${escapeHtml(dateStr)}` : ""}</small>
              </div>
            </div>
            <span class="user-status-chip ${chipCls}">${escapeHtml(status)}</span>
          </div>
          <div class="admin-list-actions">
            <button type="button" class="glass-btn glass-btn-sm" data-admin-edit-user="${escapeHtml(u.uid)}" data-current-name="${escapeHtml(u.displayName)}">Edit Name</button>
            ${
              isSelf
                ? ""
                : `${status !== "approved" ? `<button type="button" class="glass-btn glass-btn-accent glass-btn-sm" data-admin-approve-uid="${escapeHtml(u.uid)}" data-approval-val="approved">Approve</button>` : ""}
                   ${status === "pending" ? `<button type="button" class="glass-btn glass-btn-sm glass-btn-danger" data-admin-approve-uid="${escapeHtml(u.uid)}" data-approval-val="rejected">Reject</button>` : ""}
                   ${status === "approved" ? `<button type="button" class="glass-btn glass-btn-sm" data-admin-approve-uid="${escapeHtml(u.uid)}" data-approval-val="pending">Revoke</button>` : ""}
                   <button type="button" class="glass-btn glass-btn-danger glass-btn-sm" data-admin-delete-user="${escapeHtml(u.uid)}" data-user-name="${escapeHtml(u.displayName)}">Delete</button>`
            }
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadAdminUsers() {
  const listEl = document.getElementById("admin-users-list");
  if (!listEl) return;
  listEl.innerHTML = `<div class="admin-empty-note">Loading accounts...</div>`;
  try {
    adminState.users = await window.FireRecipeCloud.fetchAllUsersForAdmin();
    updateAdminUsersPendingBadge();
    renderAdminUsersList();
  } catch (err) {
    listEl.innerHTML = `<div class="admin-empty-note">${escapeHtml(formatCommunityError(err))}</div>`;
  }
}

async function loadAdminReports() {
  const listEl = document.getElementById("admin-reports-list");
  const countEl = document.getElementById("admin-reports-count");
  if (!listEl) return;
  listEl.innerHTML = `<div class="admin-empty-note">Loading reports...</div>`;
  try {
    adminState.reports = await window.FireRecipeCloud.fetchCommunityReports();
    if (countEl) countEl.textContent = `${adminState.reports.length} open ${adminState.reports.length === 1 ? "report" : "reports"}`;
    if (!adminState.reports.length) {
      listEl.innerHTML = `<div class="admin-empty-note">Clean queue — zero reports waiting!</div>`;
      return;
    }
    listEl.innerHTML = adminState.reports
      .map(
        (r) => `
        <div class="admin-list-row">
          <div class="admin-list-row-top">
            <div>
              <strong>${escapeHtml(r.postTitle || r.postId)}</strong>
              <small>${escapeHtml(r.reason || "Reported")}${r.note ? ` — ${escapeHtml(r.note)}` : ""}</small>
            </div>
          </div>
          <div class="admin-list-actions">
            <button type="button" class="glass-btn glass-btn-sm glass-btn-danger" data-admin-del-post="${escapeHtml(r.postId)}" data-admin-report-id="${escapeHtml(r.id)}">Delete Post</button>
            <button type="button" class="glass-btn glass-btn-sm" data-admin-dismiss-report="${escapeHtml(r.id)}">Dismiss Report</button>
          </div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    listEl.innerHTML = `<div class="admin-empty-note">${escapeHtml(formatCommunityError(err))}</div>`;
  }
}

function sortStartersByOrder(arr) {
  return [...(arr || [])].sort((a, b) => {
    const ao = Number.isFinite(Number(a?.sortOrder)) ? Number(a.sortOrder) : Number.isFinite(Number(a?.order)) ? Number(a.order) : 9999;
    const bo = Number.isFinite(Number(b?.sortOrder)) ? Number(b.sortOrder) : Number.isFinite(Number(b?.order)) ? Number(b.order) : 9999;
    if (ao !== bo) return ao - bo;
    return String(a?.title || "").localeCompare(String(b?.title || ""));
  });
}

async function loadAdminStarters() {
  const listEl = document.getElementById("admin-starters-list");
  if (!listEl) return;
  listEl.innerHTML = `<div class="admin-empty-note">Loading default dishes...</div>`;
  try {
    const fetched = await window.FireRecipeCloud.fetchStarterRecipes();
    adminState.starters = sortStartersByOrder(fetched);
    remoteStarterRecipes = adminState.starters;
    if (!adminState.starters.length) {
      listEl.innerHTML = `<div class="admin-empty-note">No cloud default dishes yet. Click <strong>Seed Built-ins</strong> to publish FireRecipe's 3 starter recipes.</div>`;
      return;
    }
    listEl.innerHTML = adminState.starters
      .map(
        (s, idx) => `
        <div class="admin-list-row">
          <div class="admin-list-row-top">
            <div>
              <strong>${escapeHtml(s.title)}</strong>
              <small>${escapeHtml(s.category || "Dish")} • ${(s.prepMinutes || 0) + (s.cookMinutes || 0)}m • ${s.servings || 2} servings</small>
            </div>
          </div>
          <div class="admin-list-actions">
            <button type="button" class="glass-btn glass-btn-sm admin-move-btn" data-admin-move-starter="${escapeHtml(s.id)}" data-move-dir="-1" title="Move up" aria-label="Move up" ${idx === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="glass-btn glass-btn-sm admin-move-btn" data-admin-move-starter="${escapeHtml(s.id)}" data-move-dir="1" title="Move down" aria-label="Move down" ${idx === adminState.starters.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="glass-btn glass-btn-sm" data-admin-edit-starter="${escapeHtml(s.id)}">Edit</button>
            <button type="button" class="glass-btn glass-btn-sm glass-btn-danger" data-admin-del-starter="${escapeHtml(s.id)}">Delete</button>
          </div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    listEl.innerHTML = `<div class="admin-empty-note">${escapeHtml(formatCommunityError(err))}</div>`;
  }
}

function syncAdminConfigFormUI() {
  const annToggle = document.getElementById("admin-cfg-announcement-enabled");
  const annText = document.getElementById("admin-cfg-announcement-text");
  const annStart = document.getElementById("admin-cfg-announcement-start");
  const annEnd = document.getElementById("admin-cfg-announcement-end");
  const postToggle = document.getElementById("admin-cfg-posting-enabled");
  const toLocalInput = (ms) => {
    if (!ms) return "";
    const d = new Date(Number(ms));
    if (isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  if (annToggle) annToggle.checked = Boolean(remoteAppConfig.announcementEnabled);
  if (annText) annText.value = remoteAppConfig.announcement || "";
  if (annStart) annStart.value = toLocalInput(remoteAppConfig.announcementStartAt);
  if (annEnd) annEnd.value = toLocalInput(remoteAppConfig.announcementEndAt);
  if (postToggle) postToggle.checked = remoteAppConfig.communityPostingEnabled !== false;
  const disabled = new Set(Array.isArray(remoteAppConfig.disabledLibraries) ? remoteAppConfig.disabledLibraries : []);
  document.querySelectorAll("[data-admin-lib]").forEach((cb) => {
    cb.checked = !disabled.has(cb.dataset.adminLib);
  });
}

function setupCommunityAndAdminEvents() {
  // Community toolbar sort & refresh & load more
  document.querySelectorAll("[data-comm-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sortBy = btn.dataset.commSort;
      if (communityState.sortBy === sortBy) return;
      communityState.sortBy = sortBy;
      document.querySelectorAll("[data-comm-sort]").forEach((b) => {
        const active = b.dataset.commSort === sortBy;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      loadCommunityFeed({ reset: true });
    });
  });
  document.getElementById("community-refresh-btn")?.addEventListener("click", () => loadCommunityFeed({ reset: true }));
  document.getElementById("community-load-more-btn")?.addEventListener("click", () => loadCommunityFeed({ reset: false }));

  // Report Modal
  document.getElementById("close-report-btn")?.addEventListener("click", () => closeReportModal());
  // Safe backdrop dismissal wired via bindSafeBackdropClose() in setupV24Events()
  document.getElementById("report-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const post = communityState.pendingReportPost;
    if (!post || !authState.user) return;
    const reason = document.querySelector('input[name="report-reason"]:checked')?.value || "Other";
    const note = document.getElementById("report-note-input")?.value.trim() || "";
    try {
      await window.FireRecipeCloud.reportCommunityPost(authState.user.uid, post.id, post.title, reason, note);
      closeReportModal();
      showToast("Report sent for admin review.");
    } catch (err) {
      showToast(formatCommunityError(err));
    }
  });

  // Admin Studio
  document.getElementById("open-admin-studio-btn")?.addEventListener("click", openAdminModal);
  document.getElementById("close-admin-btn")?.addEventListener("click", () => closeAdminModal());
  // Safe backdrop dismissal wired via bindSafeBackdropClose() in setupV24Events()
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
  });
  document.getElementById("admin-refresh-reports-btn")?.addEventListener("click", loadAdminReports);
  document.getElementById("admin-refresh-users-btn")?.addEventListener("click", loadAdminUsers);

  document.querySelectorAll("[data-user-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      adminState.userFilter = chip.dataset.userFilter;
      document.querySelectorAll("[data-user-filter]").forEach((c) => {
        c.classList.toggle("active", c.dataset.userFilter === adminState.userFilter);
      });
      renderAdminUsersList();
    });
  });

  document.getElementById("admin-users-list")?.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-admin-approve-uid]");
    if (!btn || !authState.user) return;
    const targetUid = btn.dataset.adminApproveUid;
    const nextStatus = btn.dataset.approvalVal;
    btn.disabled = true;
    try {
      await window.FireRecipeCloud.setUserApprovalStatus(targetUid, nextStatus, authState.user.uid);
      const userRec = adminState.users.find((u) => u.uid === targetUid);
      if (userRec) userRec.approvalStatus = nextStatus;
      updateAdminUsersPendingBadge();
      renderAdminUsersList();
      showToast(
        nextStatus === "approved"
          ? "Account approved!"
          : nextStatus === "rejected"
          ? "Account rejected."
          : "Access revoked (set to pending)."
      );
    } catch (err) {
      btn.disabled = false;
      showToast(formatCommunityError(err));
    }
  });

  // Pending Approval Modal actions
  document.getElementById("close-pending-btn")?.addEventListener("click", () => closePendingApprovalModal());
  document.getElementById("pending-guest-btn")?.addEventListener("click", () => closePendingApprovalModal());
  // Safe backdrop dismissal wired via bindSafeBackdropClose() in setupV24Events()
  document.getElementById("pending-signout-btn")?.addEventListener("click", async () => {
    closePendingApprovalModal();
    await window.FireRecipeCloud?.signOutUser();
    showToast("Signed out. Switched to Guest Mode.");
  });
  document.getElementById("pending-check-btn")?.addEventListener("click", async () => {
    if (!authState.user) return;
    const btn = document.getElementById("pending-check-btn");
    if (btn) btn.disabled = true;
    try {
      const { profile } = await window.FireRecipeCloud.pullUserCloudData(authState.user.uid);
      const status = profile?.approvalStatus || "pending";
      authState.approvalStatus = status;
      updateAccountUI();
      if (status === "approved") {
        closePendingApprovalModal();
        showToast("You're approved! Cloud Sync is now active.");
        handleCloudUserChange(authState.user, { isInitial: false });
      } else if (status === "rejected") {
        openPendingApprovalModal("rejected");
      } else {
        showToast("Still waiting for admin approval.");
      }
    } catch (_) {
      showToast("Couldn't check status right now.");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById("admin-reports-list")?.addEventListener("click", async (e) => {
    const dismissBtn = e.target.closest("[data-admin-dismiss-report]");
    if (dismissBtn) {
      try {
        await window.FireRecipeCloud.deleteCommunityReport(dismissBtn.dataset.adminDismissReport);
        showToast("Report dismissed.");
        loadAdminReports();
      } catch (err) {
        showToast(formatCommunityError(err));
      }
      return;
    }
    const delPostBtn = e.target.closest("[data-admin-del-post]");
    if (delPostBtn) {
      try {
        await window.FireRecipeCloud.deleteCommunityPost(delPostBtn.dataset.adminDelPost);
        await window.FireRecipeCloud.deleteCommunityReport(delPostBtn.dataset.adminReportId);
        communityState.posts = communityState.posts.filter((p) => p.id !== delPostBtn.dataset.adminDelPost);
        if (state.activeCategory === "Community") renderRecipeGrid();
        showToast("Post removed & report closed.");
        loadAdminReports();
      } catch (err) {
        showToast(formatCommunityError(err));
      }
    }
  });

  document.getElementById("admin-seed-starters-btn")?.addEventListener("click", async () => {
    try {
      for (let i = 0; i < STARTER_RECIPES.length; i++) {
        await window.FireRecipeCloud.upsertStarterRecipe({ ...STARTER_RECIPES[i], order: i + 1 });
      }
      showToast("Seeded built-in default dishes!");
      loadAdminStarters();
    } catch (err) {
      showToast(formatCommunityError(err));
    }
  });

  document.getElementById("admin-new-starter-btn")?.addEventListener("click", () => {
    editorContext = { mode: "starter", targetId: `starter-${Date.now()}` };
    closeAdminModal();
    setTimeout(() => openEditorModal(null), 180);
  });

  document.getElementById("admin-starters-list")?.addEventListener("click", async (e) => {
    const moveBtn = e.target.closest("[data-admin-move-starter]");
    if (moveBtn) {
      const id = moveBtn.dataset.adminMoveStarter;
      const dir = Number(moveBtn.dataset.moveDir);
      const idx = adminState.starters.findIndex((s) => s.id === id);
      const swapIdx = idx + dir;
      if (idx < 0 || swapIdx < 0 || swapIdx >= adminState.starters.length) return;
      const reordered = [...adminState.starters];
      const temp = reordered[idx];
      reordered[idx] = reordered[swapIdx];
      reordered[swapIdx] = temp;
      try {
        await Promise.all(
          reordered.map((item, i) =>
            window.FireRecipeCloud.upsertStarterRecipe({ ...item, sortOrder: i, order: i + 1 })
          )
        );
        adminState.starters = reordered.map((item, i) => ({ ...item, sortOrder: i, order: i + 1 }));
        remoteStarterRecipes = adminState.starters;
        applyRemoteStarterDishesToLibrary(remoteStarterRecipes);
        await loadAdminStarters();
        showToast("Order updated!");
      } catch (err) {
        showToast(formatCommunityError(err));
      }
      return;
    }
    const editBtn = e.target.closest("[data-admin-edit-starter]");
    if (editBtn) {
      const target = adminState.starters.find((s) => s.id === editBtn.dataset.adminEditStarter);
      if (target) {
        editorContext = { mode: "starter", targetId: target.id };
        closeAdminModal();
        setTimeout(() => openEditorModal(target), 180);
      }
      return;
    }
    const delBtn = e.target.closest("[data-admin-del-starter]");
    if (delBtn) {
      try {
        await window.FireRecipeCloud.deleteStarterRecipe(delBtn.dataset.adminDelStarter);
        showToast("Default dish deleted.");
        loadAdminStarters();
      } catch (err) {
        showToast(formatCommunityError(err));
      }
    }
  });

  document.getElementById("admin-panel-config")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const disabledLibraries = [];
    document.querySelectorAll("[data-admin-lib]").forEach((cb) => {
      if (!cb.checked) disabledLibraries.push(cb.dataset.adminLib);
    });
    const startVal = document.getElementById("admin-cfg-announcement-start")?.value || "";
    const endVal = document.getElementById("admin-cfg-announcement-end")?.value || "";
    const patch = {
      announcementEnabled: Boolean(document.getElementById("admin-cfg-announcement-enabled")?.checked),
      announcement: document.getElementById("admin-cfg-announcement-text")?.value.trim() || "",
      announcementStartAt: startVal ? new Date(startVal).getTime() : null,
      announcementEndAt: endVal ? new Date(endVal).getTime() : null,
      communityPostingEnabled: Boolean(document.getElementById("admin-cfg-posting-enabled")?.checked),
      disabledLibraries
    };
    try {
      await window.FireRecipeCloud.updateAppConfig(patch);
      applyGlobalAppConfig(patch);
      showToast("Saved & synced app config to all users!");
    } catch (err) {
      showToast(formatCommunityError(err));
    }
  });
}

async function loadPublicGlobalConfigAndStarters() {
  applyGlobalAppConfig(loadCachedAppConfig());
  if (!window.FireRecipeCloud?.isConfigured()) return;
  try {
    const cfg = await window.FireRecipeCloud.fetchAppConfig();
    if (cfg) applyGlobalAppConfig(cfg);
  } catch (_) {}
  try {
    const starters = await window.FireRecipeCloud.fetchStarterRecipes();
    if (starters.length) {
      remoteStarterRecipes = starters;
      try {
        localStorage.setItem(STARTERS_CACHE_KEY, JSON.stringify(starters));
      } catch (_) {}
      applyRemoteStarterDishesToLibrary(starters);
    }
  } catch (_) {}
}

// Gate sign-ups with Admin Approval before running cloud sync
const _origHandleCloudUserChange = handleCloudUserChange;
handleCloudUserChange = async function (user, opts) {
  if (!user) {
    authState.isAdmin = false;
    authState.approvalStatus = "approved";
    updateAdminVisibilityUI();
    await _origHandleCloudUserChange(null, opts);
    restoreCookState();
    return;
  }

  authState.user = user;
  authState.syncing = true;
  updateAccountUI();
  restoreCookState();

  // Check Admin status first (admins are always approved)
  try {
    authState.isAdmin = await window.FireRecipeCloud.checkIsAdmin(user.uid);
  } catch (_) {
    authState.isAdmin = false;
  }
  updateAdminVisibilityUI();

  if (authState.isAdmin) {
    authState.approvalStatus = "approved";
    await _origHandleCloudUserChange(user, opts);
    // Quietly fetch pending user count so Admin Studio shows badge immediately
    try {
      adminState.users = await window.FireRecipeCloud.fetchAllUsersForAdmin();
      updateAdminUsersPendingBadge();
    } catch (_) {}
    if (state.activeCategory === "Community") loadCommunityFeed({ reset: true });
    return;
  }

  // Non-admin: check approvalStatus on users/{uid}
  let profile = null;
  try {
    const res = await window.FireRecipeCloud.pullUserCloudData(user.uid);
    profile = res?.profile || null;
  } catch (_) {}

  if (!profile) {
    // Brand-new signup: register profile with approvalStatus: "pending"
    try {
      profile = await window.FireRecipeCloud.ensurePendingUserProfile(user);
    } catch (_) {}
  }

  // Legacy existing docs without approvalStatus remain approved; new signups are "pending"
  const status = profile?.approvalStatus || "approved";
  authState.approvalStatus = status;
  authState.syncing = false;
  updateAccountUI();

  if (status === "pending" || status === "rejected") {
    if (!opts?.isInitial || status === "pending") {
      setTimeout(() => openPendingApprovalModal(status), 160);
    }
    return;
  }

  await _origHandleCloudUserChange(user, opts);
  if (state.activeCategory === "Community") {
    loadCommunityFeed({ reset: true });
  }
};

/* ---------------------------------------------------------
   12.9 V24 HELPERS: SAFE BACKDROPS, I18N, FOUNDATION SYNC,
        UNIFIED SEARCH, GUEST GATING & RADIO YOUTUBE PLAYER
   --------------------------------------------------------- */
function bindSafeBackdropClose(modalEl, closeFn) {
  if (!modalEl) return;
  let downOnBackdrop = false;
  modalEl.addEventListener("pointerdown", (e) => {
    downOnBackdrop = e.target === modalEl;
  });
  modalEl.addEventListener("click", (e) => {
    if (downOnBackdrop && e.target === modalEl) {
      closeFn();
    }
    downOnBackdrop = false;
  });
}

function t(key, fallback = "") {
  return window.FireRecipeI18n ? window.FireRecipeI18n.t(key, fallback) : (fallback || key);
}
function trDish(text) {
  return window.FireRecipeI18n && state.settings.lang === "vi" ? window.FireRecipeI18n.tr(text) : (text || "");
}
function trCat(label) {
  return window.FireRecipeI18n && state.settings.lang === "vi" ? window.FireRecipeI18n.translateCategory(label) : (label || "");
}

function applyLanguageSetting() {
  const lang = state.settings.lang === "vi" ? "vi" : "en";
  state.settings.lang = lang;
  if (window.FireRecipeI18n) {
    window.FireRecipeI18n.applyStaticDomTranslations(lang);
  }
}

function setAppLanguage(lang) {
  state.settings.lang = lang === "vi" ? "vi" : "en";
  saveSettings();
  applyLanguageSetting();
  renderCategories();
  renderRecipeGrid();
  if (state.openRecipeId) renderRecipeModal();
  if (walkthroughState.active) renderWalkthroughStep();
  showToast(state.settings.lang === "vi" ? "Đã chuyển sang Tiếng Việt!" : "Switched to English!");
}

function requireRegisteredAccount(actionLabel, { closeRecipeFirst = false } = {}) {
  if (authState.user && isUserApproved()) return true;
  if (closeRecipeFirst) closeRecipeModal({ restoreFocus: false });
  if (!authState.user) {
    showToast(`Sign in to ${actionLabel}!`);
    setTimeout(openAuthModal, closeRecipeFirst ? 180 : 0);
  } else {
    setTimeout(() => openPendingApprovalModal(authState.approvalStatus), closeRecipeFirst ? 180 : 0);
  }
  return false;
}

function getFoundationDishes() {
  try {
    if (Array.isArray(remoteStarterRecipes) && remoteStarterRecipes.length > 0) {
      return JSON.parse(JSON.stringify(remoteStarterRecipes));
    }
    const cached = JSON.parse(localStorage.getItem(STARTERS_CACHE_KEY) || "[]");
    if (Array.isArray(cached) && cached.length > 0) {
      remoteStarterRecipes = cached;
      return JSON.parse(JSON.stringify(cached));
    }
  } catch (_) {}
  return JSON.parse(JSON.stringify(STARTER_RECIPES));
}

function applyRemoteStarterDishesToLibrary(starters) {
  if (!Array.isArray(starters) || starters.length === 0) return;
  if (!authState.user) {
    // Guest Mode: replace foundation state cleanly with Admin's latest defaults
    state.recipes = JSON.parse(JSON.stringify(starters));
    saveRecipes();
    renderRecipeGrid();
    updateBackupStats();
    return;
  }
  // Signed-in user: update matching foundation IDs (keep user's favorite!) & add new starters
  let changed = false;
  const byId = new Map(state.recipes.map((r) => [r.id, r]));
  starters.forEach((st) => {
    if (!st || !st.id) return;
    if (byId.has(st.id)) {
      const prev = byId.get(st.id);
      const updated = { ...JSON.parse(JSON.stringify(st)), favorite: Boolean(prev.favorite) };
      const idx = state.recipes.findIndex((r) => r.id === st.id);
      if (idx >= 0) {
        state.recipes[idx] = updated;
        changed = true;
      }
    } else {
      state.recipes.push(JSON.parse(JSON.stringify(st)));
      changed = true;
    }
  });
  if (changed) {
    saveRecipes();
    renderRecipeGrid();
    updateBackupStats();
  }
}

function resetAppToFoundationState() {
  // Stop alarms, speech, sync timers & close open modals
  if (alarmLoopTimer) {
    clearInterval(alarmLoopTimer);
    alarmLoopTimer = null;
  }
  clearTimeout(cloudProfileSyncTimer);
  document.getElementById("timer-alarm-overlay")?.classList.add("hidden");
  stopSpeech();
  closeSettingsModal();
  closeAdminModal();
  closeRecipeModal({ restoreFocus: false });
  closeEditorModal();
  closeAuthModal({ restoreFocus: false });
  closePendingApprovalModal();
  closeReportModal();
  closeCookMode();

  // Clear active Cook sessions from view
  cookState.sessions = [];
  cookState.activeRecipeId = null;
  if (cookState.tickInterval) {
    clearInterval(cookState.tickInterval);
    cookState.tickInterval = null;
  }

  // Restore clean foundation data & defaults
  state.recipes = getFoundationDishes();
  state.settings = { ...DEFAULT_SETTINGS };
  state.viewMode = "big";
  state.activeLibraries = new Set(DEFAULT_LIBRARIES);
  state.activeCategory = "All";
  state.searchQuery = "";
  state.customServings = {};
  state.exportSelectedIds = new Set();
  state.exportSelectionInitialized = false;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.recipes));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
    localStorage.setItem(VIEW_MODE_KEY, state.viewMode);
    localStorage.setItem(LIBRARIES_KEY, JSON.stringify(Array.from(state.activeLibraries)));
  } catch (_) {}

  applyTheme();
  applyAmbientFireSetting();
  applyLanguageSetting();
  syncSettingsControlsUI();
  updateViewModeUI();
  syncLibraryCheckboxesUI();
  updateLibraryBadge();
  const dIn = document.getElementById("search-input");
  const mIn = document.getElementById("mobile-search-input");
  if (dIn) dIn.value = "";
  if (mIn) mIn.value = "";
  hideUnifiedSearchDropdowns();
  renderCategories();
  renderRecipeGrid();
  updateDockCookBadge();
  updateBackupStats();
}

/* --- Unified Smart Search Dropdown (Saved -> Community -> Global Library) --- */
let unifiedSearchTimer = null;
let lastUnifiedGlobalMeals = [];

function hideUnifiedSearchDropdowns() {
  document.getElementById("desktop-search-dropdown")?.classList.add("hidden");
  document.getElementById("mobile-search-results")?.classList.add("hidden");
}

function scheduleUnifiedSearch(rawQuery) {
  const q = String(rawQuery || "").trim();
  clearTimeout(unifiedSearchTimer);
  if (q.length < 2) {
    hideUnifiedSearchDropdowns();
    return;
  }
  unifiedSearchTimer = setTimeout(() => runUnifiedSearch(q), 190);
}

async function runUnifiedSearch(query) {
  const qLower = query.toLowerCase();
  const savedMatches = state.recipes
    .filter((r) => {
      const hay = `${r.title || ""} ${trDish(r.title || "")} ${r.category || ""} ${(r.ingredients || []).map((i) => i.name).join(" ")}`.toLowerCase();
      return hay.includes(qLower);
    })
    .slice(0, 4);

  const commMatches = (communityState.posts || [])
    .filter((p) => `${p.title || ""} ${p.authorName || ""} ${p.category || ""}`.toLowerCase().includes(qLower))
    .slice(0, 3);

  renderUnifiedSearchHtml(query, savedMatches, commMatches, [], true);

  // Trigger background fetch of Community if not yet loaded
  if (!communityState.loadedOnce && !communityState.loading && window.FireRecipeCloud?.isConfigured()) {
    loadCommunityFeed({ reset: true });
  }

  // Search active global libraries (reusing TheMealDB + built-in FIRE_CLASSICS for crisp speed)
  const globalMatches = [];
  if (state.activeLibraries.has("fireclassics")) {
    FIRE_CLASSICS.forEach((m) => {
      if (`${m.strMeal} ${m.strArea} ${m.strCategory}`.toLowerCase().includes(qLower)) {
        globalMatches.push(m);
      }
    });
  }
  if (state.activeLibraries.has("themealdb")) {
    try {
      const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        (data.meals || []).slice(0, 4).forEach((m) => globalMatches.push({ ...m, source: "themealdb" }));
      }
    } catch (_) {}
  }
  lastUnifiedGlobalMeals = globalMatches.slice(0, 5);
  if (state.searchQuery.trim() === query) {
    renderUnifiedSearchHtml(query, savedMatches, commMatches, lastUnifiedGlobalMeals, false);
  }
}

function renderUnifiedSearchHtml(query, saved, comm, globals, loadingGlobal) {
  const parts = [];
  if (saved.length > 0) {
    parts.push(`<div class="usearch-group-label">${escapeHtml(t("savedTag", "Saved"))}</div>`);
    saved.forEach((r) => {
      parts.push(`
        <button type="button" class="usearch-row" data-usearch-saved="${escapeHtml(r.id)}">
          <img class="usearch-thumb" src="${escapeHtml(r.photo || DEFAULT_COVER)}" alt="" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
          <span class="usearch-meta">
            <strong>${escapeHtml(trDish(r.title))}</strong>
            <span class="usearch-sub"><span class="source-pill is-saved">${escapeHtml(t("savedTag", "Saved"))}</span> ${escapeHtml(trCat(r.category || "Dish"))}</span>
          </span>
        </button>
      `);
    });
  } else if (comm.length > 0 || globals.length > 0) {
    parts.push(`<div class="usearch-group-label">${escapeHtml(t("noSavedTryThese", "No saved match — try these:"))}</div>`);
  }

  if (comm.length > 0) {
    parts.push(`<div class="usearch-group-label">${escapeHtml(t("communityTag", "Community"))}</div>`);
    comm.forEach((p) => {
      parts.push(`
        <button type="button" class="usearch-row" data-usearch-comm="${escapeHtml(p.id)}">
          <img class="usearch-thumb" src="${escapeHtml(p.photo || DEFAULT_COVER)}" alt="" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
          <span class="usearch-meta">
            <strong>${escapeHtml(trDish(p.title))}</strong>
            <span class="usearch-sub"><span class="source-pill is-community">${escapeHtml(t("communityTag", "Community"))}</span> by ${escapeHtml(p.authorName || "Chef")}</span>
          </span>
        </button>
      `);
    });
  }

  if (globals.length > 0) {
    parts.push(`<div class="usearch-group-label">${escapeHtml(t("globalTag", "Global Library"))}</div>`);
    globals.forEach((m, i) => {
      parts.push(`
        <button type="button" class="usearch-row usearch-row-clickable" data-usearch-global="${i}">
          <img class="usearch-thumb" src="${escapeHtml(m.strMealThumb || DEFAULT_COVER)}" alt="" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
          <span class="usearch-meta">
            <strong>${escapeHtml(trDish(m.strMeal))}</strong>
            <span class="usearch-sub"><span class="source-pill is-global">${escapeHtml(t("globalTag", "Global"))}</span> ${escapeHtml(trCat(m.strArea || m.strCategory || ""))}</span>
          </span>
        </button>
      `);
    });
  } else if (loadingGlobal) {
    parts.push(`<div class="radio-yt-note">${escapeHtml(t("searchingWorld", "Searching recipes..."))}</div>`);
  }

  const html = parts.join("");
  const desk = document.getElementById("desktop-search-dropdown");
  const mob = document.getElementById("mobile-search-results");
  [desk, mob].forEach((el) => {
    if (!el) return;
    if (!html) {
      el.classList.add("hidden");
      el.innerHTML = "";
    } else {
      el.innerHTML = html;
      el.classList.remove("hidden");
    }
  });
}

function handleUnifiedSearchClick(e) {
  const savedBtn = e.target.closest("[data-usearch-saved]");
  if (savedBtn) {
    hideUnifiedSearchDropdowns();
    closeMobileSearchPopover({ restoreFocus: false });
    openRecipeModal(savedBtn.dataset.usearchSaved);
    return;
  }
  const commBtn = e.target.closest("[data-usearch-comm]");
  if (commBtn) {
    const post = communityState.posts.find((p) => p.id === commBtn.dataset.usearchComm);
    if (post) {
      hideUnifiedSearchDropdowns();
      closeMobileSearchPopover({ restoreFocus: false });
      openRecipeModal(post.id, { communityPost: post });
    }
    return;
  }
  const globalBtn = e.target.closest("[data-usearch-global]");
  if (globalBtn) {
    const meal = lastUnifiedGlobalMeals[Number(globalBtn.dataset.usearchGlobal)];
    if (meal) {
      hideUnifiedSearchDropdowns();
      closeMobileSearchPopover({ restoreFocus: false });
      if (typeof openWikiDishPreview === "function") {
        openWikiDishPreview(meal);
      } else {
        editorContext = { mode: "personal", targetId: null };
        openEditorModal(null);
        setTimeout(() => applyWorldMealToEditor(meal), 60);
      }
    }
  }
}

/* --- Radio YouTube Search & Embedded Player --- */
function extractYouTubeVideoId(input) {
  const raw = String(input || "").trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  const m = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

function toggleRadioYoutubePanel() {
  const panel = document.getElementById("radio-youtube-panel");
  if (!panel) return;
  const willOpen = panel.classList.contains("hidden");
  panel.classList.toggle("hidden", !willOpen);
  if (willOpen) {
    document.getElementById("radio-yt-input")?.focus({ preventScroll: true });
  }
  renderRadioPresets();
}

function playYouTubeVideoInRadio(videoId, title = "YouTube Video") {
  // Pause MP3 radio stream so audio never overlaps
  if (radioState.audioEl) radioState.audioEl.pause();
  stopHearthAudio();
  radioState.playing = false;
  radioState.status = "idle";
  syncRadioUI();

  const wrap = document.getElementById("radio-yt-player-wrap");
  const iframe = document.getElementById("radio-yt-iframe");
  if (!wrap || !iframe) return;
  iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
  wrap.classList.remove("hidden");
  document.getElementById("radio-station-name").textContent = title;
  document.getElementById("radio-station-sub").textContent = "Playing from YouTube";
  document.getElementById("radio-mini-freq").textContent = "YT";
}

function stopRadioYoutubePlayer() {
  const wrap = document.getElementById("radio-yt-player-wrap");
  const iframe = document.getElementById("radio-yt-iframe");
  if (iframe) iframe.src = "";
  if (wrap) wrap.classList.add("hidden");
}

async function searchYouTubePublic(query) {
  const directId = extractYouTubeVideoId(query);
  const resEl = document.getElementById("radio-yt-results");
  if (directId) {
    playYouTubeVideoInRadio(directId, "YouTube Stream");
    if (resEl) resEl.innerHTML = "";
    return;
  }
  if (!resEl) return;
  resEl.innerHTML = `<div class="radio-yt-note">Searching YouTube across live public nodes...</div>`;

  // Build dynamic healthy proxy pool (cached node first -> Invidious live API -> Piped fallback)
  let pool = [];
  try {
    const cached = sessionStorage.getItem("fireRecipe_ytNode_v1");
    if (cached) pool.push(JSON.parse(cached));
  } catch (_) {}

  // Dynamic Invidious live instance lookup (non-blocking 2.8s cap)
  try {
    const c = new AbortController();
    const tm = setTimeout(() => c.abort(), 2800);
    const inv = await fetch("https://api.invidious.io/instances.json?sort_by=health", { signal: c.signal }).then((r) => r.json());
    clearTimeout(tm);
    if (Array.isArray(inv)) {
      inv.forEach((entry) => {
        const info = entry?.[1];
        if (info && info.api && info.type === "https" && info.uri) {
          pool.push({ type: "invidious", base: info.uri.replace(/\/$/, "") });
        }
      });
    }
  } catch (_) {}

  // Curated Piped & Invidious fallback nodes
  [
    { type: "invidious", base: "https://inv.nadeko.net" },
    { type: "invidious", base: "https://invidious.nerdvpn.de" },
    { type: "piped", base: "https://pipedapi.kavin.rocks" },
    { type: "piped", base: "https://pipedapi.adminforge.de" },
    { type: "piped", base: "https://pipedapi.ducks.party" },
    { type: "piped", base: "https://api.piped.yt" }
  ].forEach((n) => pool.push(n));

  // Dedupe
  const seen = new Set();
  pool = pool.filter((n) => {
    if (!n?.base || seen.has(n.base)) return false;
    seen.add(n.base);
    return true;
  });

  let videos = [];
  for (const node of pool.slice(0, 8)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const url =
        node.type === "invidious"
          ? `${node.base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`
          : `${node.base}/search?q=${encodeURIComponent(query)}&filter=videos`;
      const r = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!r.ok) continue;
      const data = await r.json();
      if (node.type === "invidious" && Array.isArray(data)) {
        videos = data
          .filter((it) => it && it.videoId)
          .map((it) => ({
            id: it.videoId,
            title: it.title || "Video",
            author: it.author || "YouTube",
            thumb: (it.videoThumbnails?.[0]?.url) || `https://i.ytimg.com/vi/${it.videoId}/mqdefault.jpg`
          }))
          .slice(0, 6);
      } else if (Array.isArray(data?.items)) {
        videos = data.items
          .map((it) => {
            const vid = extractYouTubeVideoId(`https://youtube.com${it.url || ""}`);
            return vid ? { id: vid, title: it.title || "Video", author: it.uploaderName || "YouTube", thumb: it.thumbnail || `https://i.ytimg.com/vi/${vid}/mqdefault.jpg` } : null;
          })
          .filter(Boolean)
          .slice(0, 6);
      }
      if (videos.length > 0) {
        try {
          sessionStorage.setItem("fireRecipe_ytNode_v1", JSON.stringify(node));
        } catch (_) {}
        break;
      }
    } catch (_) {}
  }

  if (videos.length === 0) {
    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    resEl.innerHTML = `
      <div class="radio-yt-note">
        Public search proxies are rate-limited right now. Paste any YouTube link above to play directly, or
        <a href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer">open YouTube search ↗</a>.
      </div>
      <div class="radio-yt-quick">
        <button type="button" class="radio-yt-item" data-yt-vid="jfKfPfyJRdk" data-yt-title="Lofi Girl — beats to relax/study to">
          <img src="https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg" alt="" loading="lazy" />
          <span class="radio-yt-item-meta"><strong>Lofi Girl Radio (Live)</strong><small>Quick Cozy Pick</small></span>
        </button>
        <button type="button" class="radio-yt-item" data-yt-vid="4xDzrJKXOOY" data-yt-title="Synthwave Radio — beats to chill/game to">
          <img src="https://i.ytimg.com/vi/4xDzrJKXOOY/mqdefault.jpg" alt="" loading="lazy" />
          <span class="radio-yt-item-meta"><strong>Synthwave Chill (Live)</strong><small>Quick Cozy Pick</small></span>
        </button>
      </div>
    `;
    return;
  }

  resEl.innerHTML = videos
    .map(
      (v) => `
      <button type="button" class="radio-yt-item" data-yt-vid="${escapeHtml(v.id)}" data-yt-title="${escapeHtml(v.title)}">
        <img src="${escapeHtml(v.thumb)}" alt="" loading="lazy" />
        <span class="radio-yt-item-meta">
          <strong>${escapeHtml(v.title)}</strong>
          <small>${escapeHtml(v.author)}</small>
        </span>
      </button>
    `
    )
    .join("");
}

function setupRadioYoutubeEvents() {
  document.getElementById("radio-yt-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("radio-yt-input")?.value.trim();
    if (!q) return;
    searchYouTubePublic(q);
  });
  document.getElementById("radio-yt-results")?.addEventListener("click", (e) => {
    const item = e.target.closest("[data-yt-vid]");
    if (!item) return;
    playYouTubeVideoInRadio(item.dataset.ytVid, item.dataset.ytTitle);
  });
  document.getElementById("radio-yt-stop-btn")?.addEventListener("click", stopRadioYoutubePlayer);
}

function setupV24Events() {
  // Language switchers (Settings + Step 1 walkthrough)
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.addEventListener("click", () => setAppLanguage(btn.dataset.langChoice));
  });

  // Safe backdrop dismissal across ALL remaining modals
  bindSafeBackdropClose(document.getElementById("settings-modal"), closeSettingsModal);
  bindSafeBackdropClose(document.getElementById("recipe-modal"), closeRecipeModal);
  bindSafeBackdropClose(document.getElementById("auth-modal"), closeAuthModal);
  bindSafeBackdropClose(document.getElementById("admin-modal"), closeAdminModal);
  bindSafeBackdropClose(document.getElementById("report-modal"), closeReportModal);
  bindSafeBackdropClose(document.getElementById("pending-approval-modal"), closePendingApprovalModal);

  // Unified search clicks
  document.getElementById("desktop-search-dropdown")?.addEventListener("click", handleUnifiedSearchClick);
  document.getElementById("mobile-search-results")?.addEventListener("click", handleUnifiedSearchClick);
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#menubar-search-wrap")) {
      document.getElementById("desktop-search-dropdown")?.classList.add("hidden");
    }
  });

  // Re-render smoothly when background Vietnamese translations arrive
  if (window.FireRecipeI18n) {
    window.FireRecipeI18n.setOnTranslated(() => {
      if (state.settings.lang !== "vi") return;
      renderRecipeGrid();
      if (state.openRecipeId) renderRecipeModal();
    });
  }
}

/* ---------------------------------------------------------
   13. INITIALIZE APP
   --------------------------------------------------------- */
initMobileZoomGuard();
applyLanguageSetting();
syncLibraryCheckboxesUI();
updateLibraryBadge();
syncSettingsControlsUI();
renderCategories();
renderRecipeGrid();
setupEventListeners();
setupAccountAndTourEvents();
setupCommunityAndAdminEvents();
setupV24Events();
updateAccountUI();
updateAdminVisibilityUI();
restoreCookState();
initFirebaseCloudSync();
window.addEventListener("firerecipe:cloud-ready", loadPublicGlobalConfigAndStarters, { once: true });
if (window.FireRecipeCloud) loadPublicGlobalConfigAndStarters();
initCozyRadio();
playOneSecondIntro();
syncWakeLock();

/* =========================================================
   V25 ENGINE: FOUNDATION CLASSICS, RECIPEDB (561 w/ MACROS),
   FULL-SCREEN COOKBOOK WIKI, SLIDING NAV, KEYBOARD LIFT,
   COMMUNITY SEARCH & ADMIN BULK REVIEW QUEUE
   ========================================================= */

// 1. Expand Foundation Classics (fixes missing everyday dishes like Steak!)
(function expandFoundationClassics() {
  if (typeof FIRE_CLASSICS === "undefined" || !Array.isArray(FIRE_CLASSICS)) return;
  const extras = [
    {
      source: "fireclassics",
      strMeal: "Pan-Seared Ribeye Steak",
      strArea: "American",
      strCategory: "Steak",
      strTags: "Steak,Beef,Grill,Cast Iron,Quick",
      strMealThumb: "https://www.themealdb.com/images/media/meals/vussxq1511882648.jpg",
      prepMinutes: 10,
      cookMinutes: 10,
      servings: 2,
      ingredients: [
        { amount: 500, unit: "g", name: "ribeye beef steak (2.5 cm thick)" },
        { amount: 30, unit: "g", name: "unsalted butter" },
        { amount: 15, unit: "ml", name: "avocado or vegetable oil" },
        { amount: 15, unit: "g", name: "fresh garlic cloves, crushed" },
        { amount: 5, unit: "g", name: "fresh rosemary & thyme sprigs" },
        { amount: 6, unit: "g", name: "coarse sea salt & cracked black pepper" }
      ],
      steps: [
        { text: "Pat ribeye steaks completely dry with paper towels and rest at room temperature for 15 minutes. Season generously with coarse salt and black pepper.", timerMinutes: 15, tip: "Dry surface is the #1 secret to a deep steakhouse crust." },
        { text: "Heat a heavy cast-iron skillet over high heat until lightly smoking. Add oil and lay steaks away from you.", timerMinutes: 0, tip: "Never crowd the pan — sear at most 2 steaks at a time." },
        { text: "Sear undisturbed for 3 minutes until deeply browned, then flip.", timerMinutes: 3, tip: "Listen for a strong sizzle; lower slightly if smoking too heavily." },
        { text: "Add butter, crushed garlic, and herbs. Tilt pan and spoon foaming butter over the steak for 2–3 minutes until 54°C (medium-rare).", timerMinutes: 3, tip: "Remove steak 2°C below target — carryover heat finishes it." },
        { text: "Rest steaks on a warm plate for 6 minutes before slicing against the grain.", timerMinutes: 6, tip: "Resting locks juices inside so every slice stays tender." }
      ]
    },
    {
      source: "fireclassics",
      strMeal: "Garlic Butter Sirloin Steak",
      strArea: "American",
      strCategory: "Steak",
      strTags: "Steak,Beef,Garlic Butter,High Protein",
      strMealThumb: "https://www.themealdb.com/images/media/meals/st9shl1763755808.jpg",
      prepMinutes: 8,
      cookMinutes: 10,
      servings: 2,
      ingredients: [
        { amount: 420, unit: "g", name: "sirloin beef steak" },
        { amount: 35, unit: "g", name: "unsalted butter" },
        { amount: 12, unit: "g", name: "garlic, finely minced" },
        { amount: 15, unit: "ml", name: "olive oil" },
        { amount: 4, unit: "g", name: "flaky sea salt & black pepper" }
      ],
      steps: [
        { text: "Pat sirloin dry and season evenly with salt and cracked pepper.", timerMinutes: 0, tip: "Season right before searing so moisture stays sealed." },
        { text: "Sear in hot oil for 3 minutes per side until caramelized.", timerMinutes: 6, tip: "Use tongs, never a fork, to avoid piercing juices." },
        { text: "Reduce heat to low, add butter and garlic, and baste continuously for 1 minute.", timerMinutes: 1, tip: "Don't let minced garlic burn — keep the butter foaming gently." },
        { text: "Rest 5 minutes, slice thinly, and spoon garlic pan butter over top.", timerMinutes: 5, tip: "Serve with roasted baby potatoes or crisp asparagus." }
      ]
    },
    {
      source: "fireclassics",
      strMeal: "Classic Smash Burger",
      strArea: "American",
      strCategory: "Beef",
      strTags: "Burger,Beef,Steakhouse,Quick",
      strMealThumb: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Cheeseburger.jpg/500px-Cheeseburger.jpg",
      prepMinutes: 10,
      cookMinutes: 8,
      servings: 2,
      ingredients: [
        { amount: 320, unit: "g", name: "ground beef (80/20)" },
        { amount: 60, unit: "g", name: "cheddar cheese slices" },
        { amount: 140, unit: "g", name: "brioche burger buns" },
        { amount: 15, unit: "g", name: "unsalted butter" },
        { amount: 40, unit: "g", name: "dill pickles & thinly sliced onion" },
        { amount: 4, unit: "g", name: "fine salt & black pepper" }
      ],
      steps: [
        { text: "Loosely divide beef into 4 equal 80 g balls (do not pack tight). Toast buttered buns until golden.", timerMinutes: 2, tip: "Toasting buns prevents sauce from soaking through." },
        { text: "Place beef balls on a screaming hot flat pan and smash firmly with a flat spatula for 10 seconds to create thin lacy edges.", timerMinutes: 2, tip: "Season with salt right after smashing." },
        { text: "Scrape underneath with a sharp spatula to keep the crust, flip, add cheese, and cook 1 more minute.", timerMinutes: 1, tip: "Double-stack patties with pickles and onion on toasted buns." }
      ]
    },
    {
      source: "fireclassics",
      strMeal: "Classic French Butter Omelette",
      strArea: "French",
      strCategory: "Breakfast",
      strTags: "Eggs,Breakfast,Quick,French",
      strMealThumb: "https://www.themealdb.com/images/media/meals/yvpuuy1511797244.jpg",
      prepMinutes: 3,
      cookMinutes: 4,
      servings: 1,
      ingredients: [
        { amount: 165, unit: "g", name: "fresh eggs (approx. 3 large)" },
        { amount: 18, unit: "g", name: "unsalted butter" },
        { amount: 5, unit: "g", name: "fresh chives, finely chopped" },
        { amount: 2, unit: "g", name: "fine sea salt & white pepper" }
      ],
      steps: [
        { text: "Whisk eggs, salt, and pepper vigorously until completely smooth and pale.", timerMinutes: 1, tip: "No streaks of egg white = silky custard texture." },
        { text: "Melt butter in a non-stick skillet over medium-low heat until foaming without browning.", timerMinutes: 1, tip: "Keep heat gentle for a tender golden exterior." },
        { text: "Pour eggs in and stir rapidly with a silicone spatula while shaking the pan until softly set.", timerMinutes: 2, tip: "Stop stirring while top is still glossy, roll gently, and finish with chives." }
      ]
    },
    {
      source: "fireclassics",
      strMeal: "Herb Roast Chicken",
      strArea: "French",
      strCategory: "Chicken",
      strTags: "Roast,Chicken,Sunday Dinner,Comfort",
      strMealThumb: "https://www.themealdb.com/images/media/meals/nlxald1764112200.jpg",
      prepMinutes: 15,
      cookMinutes: 60,
      servings: 4,
      ingredients: [
        { amount: 1200, unit: "g", name: "whole chicken or bone-in chicken pieces" },
        { amount: 45, unit: "g", name: "softened unsalted butter" },
        { amount: 15, unit: "g", name: "garlic, minced" },
        { amount: 8, unit: "g", name: "fresh thyme & rosemary" },
        { amount: 10, unit: "g", name: "sea salt & cracked black pepper" }
      ],
      steps: [
        { text: "Preheat oven to 200°C. Pat chicken completely dry and rub with herb garlic butter inside and out.", timerMinutes: 5, tip: "Dry skin crisps beautifully in the oven." },
        { text: "Roast for 55–60 minutes until deeply golden and thickest thigh reaches 74°C.", timerMinutes: 58, tip: "Baste once halfway with pan drippings." },
        { text: "Rest for 12 minutes before carving.", timerMinutes: 12, tip: "Save pan juices for an instant savory gravy." }
      ]
    },
    {
      source: "fireclassics",
      strMeal: "Classic Spaghetti Carbonara",
      strArea: "Italian",
      strCategory: "Pasta",
      strTags: "Pasta,Italian,Quick,Comfort",
      strMealThumb: "https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg",
      prepMinutes: 10,
      cookMinutes: 14,
      servings: 2,
      ingredients: [
        { amount: 200, unit: "g", name: "spaghetti pasta" },
        { amount: 100, unit: "g", name: "guanciale or pancetta, diced" },
        { amount: 110, unit: "g", name: "eggs (2 yolks + 1 whole egg)" },
        { amount: 55, unit: "g", name: "Pecorino Romano, finely grated" },
        { amount: 3, unit: "g", name: "freshly cracked black pepper" }
      ],
      steps: [
        { text: "Boil spaghetti in lightly salted water until al dente. Reserve 120 ml starchy pasta water.", timerMinutes: 9, tip: "Pasta water emulsifies the silky Roman sauce." },
        { text: "Crisp guanciale slowly in a cold skillet over medium heat until golden and fat renders.", timerMinutes: 5, tip: "Turn off the heat completely before mixing eggs." },
        { text: "Whisk eggs, Pecorino, and lots of black pepper in a bowl. Toss drained hot pasta with pork fat, remove from heat, and stir egg cream with splashes of pasta water.", timerMinutes: 2, tip: "Gentle residual heat turns eggs glossy, never scrambled." }
      ]
    },
    {
      source: "fireclassics",
      strMeal: "Classic Caesar Salad",
      strArea: "Italian",
      strCategory: "Vegetarian",
      strTags: "Salad,Fresh,Quick,Lunch",
      strMealThumb: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Caesar_salad_%282%29.jpg/500px-Caesar_salad_%282%29.jpg",
      prepMinutes: 12,
      cookMinutes: 6,
      servings: 2,
      ingredients: [
        { amount: 260, unit: "g", name: "romaine lettuce, chopped" },
        { amount: 60, unit: "g", name: "sourdough bread croutons" },
        { amount: 40, unit: "g", name: "Parmesan cheese, shaved" },
        { amount: 45, unit: "ml", name: "extra-virgin olive oil" },
        { amount: 20, unit: "ml", name: "fresh lemon juice" },
        { amount: 6, unit: "g", name: "garlic & Dijon mustard" }
      ],
      steps: [
        { text: "Toss cubed sourdough in 15 ml olive oil and toast until crisp golden croutons.", timerMinutes: 6, tip: "Add a tiny pinch of garlic powder right out of the oven." },
        { text: "Whisk lemon juice, minced garlic, mustard, remaining olive oil, and half the Parmesan into a creamy dressing.", timerMinutes: 2, tip: "Add a drop of Worcestershire for classic umami depth." },
        { text: "Toss chilled crisp romaine lightly with dressing, top with warm croutons and shaved Parmesan.", timerMinutes: 1, tip: "Serve immediately so lettuce stays crunchy." }
      ]
    }
  ];
  const existingTitles = new Set(FIRE_CLASSICS.map((x) => x.strMeal.toLowerCase()));
  extras.forEach((item) => {
    const low = item.strMeal.toLowerCase();
    if (low === "classic spaghetti carbonara" && existingTitles.has("italian spaghetti carbonara")) return;
    if (!existingTitles.has(low)) {
      FIRE_CLASSICS.push(item);
    }
  });
})();

// 2. Live RecipeDB Loader (tabatkins/recipe-db — 561 real recipes with macros!)
let __recipeDbCache = null;
let __recipeDbPromise = null;
async function getRecipeDbRecipes() {
  if (__recipeDbCache) return __recipeDbCache;
  if (__recipeDbPromise) return __recipeDbPromise;
  __recipeDbPromise = fetch("https://raw.githubusercontent.com/tabatkins/recipe-db/master/db-recipes.json")
    .then((r) => r.json())
    .then((raw) => {
      const list = Object.values(raw || {})
        .filter((d) => d && d.name)
        .map((d) => {
          const tags = Array.isArray(d.tags) ? d.tags : [];
          const catGuess = tags.find((t) => /steak|beef|chicken|seafood|dessert|breakfast|pasta|soup|salad|vegetarian/i.test(t)) || "Dinner";
          return {
            source: "recipedb",
            strMeal: String(d.name).trim(),
            strArea: tags.find((t) => /italian|french|mexican|indian|chinese|japanese|thai|korean|vietnamese|american|british|spanish|greek/i.test(t)) || "Global",
            strCategory: catGuess.charAt(0).toUpperCase() + catGuess.slice(1),
            strTags: tags.join(","),
            strMealThumb: DEFAULT_COVER,
            rawRecipeDb: d
          };
        });
      __recipeDbCache = list;
      return list;
    })
    .catch(() => {
      __recipeDbPromise = null;
      return [];
    });
  return __recipeDbPromise;
}

// 3. Sliding Orange Nav Indicators (Desktop + Mobile 5-tab dock)
function syncFloatingOrbsVisibility() {
  const isNewPage = document.body.classList.contains("is-page-new");
  const isAcctPage = document.body.classList.contains("is-page-account");
  const inExplore = !isNewPage && !isAcctPage && state.activeCategory === "Community";
  const inCookbook = !isNewPage && !isAcctPage && state.activeCategory !== "Community";

  const chatOpen = !document.getElementById("worldchat-popover")?.classList.contains("hidden");
  const radioOpen = !document.getElementById("radio-expanded")?.classList.contains("hidden");
  const cornerPanelOpen = chatOpen || radioOpen;

  // Hide ALL right-side floating orbs whenever Worldchat or FireRadio is open!
  document.getElementById("floating-trio")?.classList.toggle("is-panel-open", cornerPanelOpen);

  // 1. Cook orb: ONLY visible when there is an active cooking dish (and no corner panel open)!
  const hasCookSession = Boolean(cookState?.sessions?.length > 0);
  document.getElementById("floating-cook-btn")?.classList.toggle("is-hidden-ctx", cornerPanelOpen || !hasCookSession);

  // 2. Chat orb: ALWAYS visible on Explore; on other tabs ONLY when unread messages arrive (and never when Chat/Radio open)!
  const wcBadgeEl = document.getElementById("worldchat-unread-badge");
  const unreadNum = wcBadgeEl && !wcBadgeEl.classList.contains("hidden")
    ? (parseInt(wcBadgeEl.textContent, 10) || 1)
    : 0;
  const showChat = !cornerPanelOpen && (inExplore || unreadNum > 0);
  document.getElementById("floating-chat-btn")?.classList.toggle("is-hidden-ctx", !showChat);

  // 3. Radio orb: ALWAYS visible except when Chat/Radio panel is open!
  document.getElementById("radio-mini-btn")?.classList.toggle("is-hidden-ctx", cornerPanelOpen);

  // 4. Search orb (bottom-left): ONLY on Dishes & Favorites (mobile CSS hides on desktop!)
  document.getElementById("floating-search-btn")?.classList.toggle("is-hidden-tab", !inCookbook);
  if (!inCookbook) closeMobileSearchPopover({ restoreFocus: false });

  // 5. Header View dropdown: hidden in Explore, New & Account
  document.getElementById("view-dropdown")?.classList.toggle("hidden", !inCookbook);
}

function updateSlidingNavIndicators() {
  const cat = state.activeCategory;
  // Desktop 3-tab slider
  const deskNav = document.getElementById("desktop-sliding-nav");
  const deskSlider = document.getElementById("desktop-nav-slider");
  if (deskNav && deskSlider) {
    const idx = cat === "Favorites" ? 1 : cat === "Community" ? 2 : 0;
    deskSlider.style.transform = `translateX(${idx * 100}%)`;
    deskNav.querySelectorAll(".desktop-nav-tab").forEach((btn) => {
      const active =
        (idx === 0 && btn.dataset.navTab === "All") ||
        (idx === 1 && btn.dataset.navTab === "Favorites") ||
        (idx === 2 && btn.dataset.navTab === "Community");
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  // Mobile 5-tab slider (Dishes=0, Favorites=1, Explore=2, New=3, Account=4)
  const dock = document.getElementById("mobile-glass-dock");
  const dockSlider = document.getElementById("mobile-dock-slider");
  if (dock && dockSlider) {
    const isNewPage = document.body.classList.contains("is-page-new");
    const isAcctPage = document.body.classList.contains("is-page-account");
    const activeDock = isNewPage
      ? "add"
      : isAcctPage
      ? "account"
      : cat === "Favorites"
      ? "favorites"
      : cat === "Community"
      ? "community"
      : "all";
    const dockOrder = ["all", "favorites", "community", "add", "account"];
    const idx = Math.max(0, dockOrder.indexOf(activeDock));
    dockSlider.style.transform = `translateX(${idx * 100}%)`;
    dock.querySelectorAll(".dock-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.dock === activeDock);
    });
  }

  syncFloatingOrbsVisibility();
}

// 4. Mobile Search Popover Keyboard Auto-Lift (visualViewport API)
function syncMobileSearchAboveKeyboard() {
  const pop = document.getElementById("mobile-search-popover");
  if (!pop || pop.classList.contains("hidden") || window.innerWidth > 680) return;
  const vv = window.visualViewport;
  const res = document.getElementById("mobile-search-results");
  if (!vv) return;
  const keyboardHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  if (keyboardHeight > 80) {
    pop.classList.add("keyboard-open");
    pop.style.bottom = `${keyboardHeight + 10}px`;
    if (res) {
      const avail = Math.max(120, vv.height - 96);
      res.style.maxHeight = `${Math.min(280, avail)}px`;
    }
  } else {
    pop.classList.remove("keyboard-open");
    pop.style.bottom = "";
    if (res) res.style.maxHeight = "";
  }
}

// 5. Full-Screen Cookbook Libraries Wiki Engine
const wikiState = {
  loadedAll: false,
  loading: false,
  catalog: [],
  query: "",
  library: "all",
  style: "all",
  area: "all",
  limit: 24
};

function fuzzyMatchWikiItem(item, q) {
  if (!q) return true;
  const hay = `${item.strMeal || ""} ${item.strArea || ""} ${item.strCategory || ""} ${item.strTags || ""} ${(item.rawRecipeDb?.ingredients || []).join(" ")}`.toLowerCase();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  // Synonym expansion for common searches like "steak" / "bo" / "pho"
  const syns = {
    steak: ["steak", "ribeye", "sirloin", "filet", "beef"],
    pho: ["pho", "phở", "noodle soup"],
    noodles: ["noodle", "pasta", "ramen", "pho", "pad thai", "spaghetti"],
    grill: ["grill", "steak", "bbq", "roast", "char"]
  };
  return terms.every((term) => {
    const alts = syns[term] || [term];
    return alts.some((a) => hay.includes(a));
  });
}

async function ensureWikiCatalogLoaded() {
  if (wikiState.loadedAll || wikiState.loading) return;
  wikiState.loading = true;
  const badge = document.getElementById("wiki-stats-badge");
  if (badge) badge.textContent = "Loading 6 connected libraries...";
  const grid = document.getElementById("wiki-grid");
  if (grid && !wikiState.catalog.length) {
    grid.innerHTML = `<div class="community-error-box liquid-glass"><h3>Building your Cookbook Wiki...</h3><p>Fetching dishes from RecipeDB, TheMealDB (195 nations), DummyJSON, SampleAPIs, CocktailDB &amp; Classics.</p></div>`;
  }

  const combined = [];
  const seen = new Set();
  const pushUnique = (item) => {
    if (!item?.strMeal) return;
    const key = `${item.source}:${item.strMeal.toLowerCase().trim()}`;
    if (seen.has(key)) return;
    seen.add(key);
    combined.push(item);
  };

  // Instant built-in Foundation Classics
  FIRE_CLASSICS.forEach(pushUnique);

  const tasks = [
    // Unitools World Atlas (501 authentic dishes from 120+ countries w/ real photos & macros!)
    (typeof getUnitoolsRecipes === "function" ? getUnitoolsRecipes() : Promise.resolve([]))
      .then((list) => list.forEach(pushUnique))
      .catch(() => {}),
    // BBC Good Food (1,617 full detailed recipes!)
    (typeof getBbcGoodFoodRecipes === "function" ? getBbcGoodFoodRecipes() : Promise.resolve([]))
      .then((list) => list.forEach(pushUnique))
      .catch(() => {}),
    // RecipeDB (561 real recipes w/ full macros!)
    getRecipeDbRecipes().then((list) => list.forEach(pushUnique)),
    // DummyJSON Kitchen (all 50)
    fetch("https://dummyjson.com/recipes?limit=50")
      .then((r) => r.json())
      .then((d) =>
        (d.recipes || []).forEach((r) =>
          pushUnique({
            source: "dummyjson",
            strMeal: r.name,
            strArea: r.cuisine || "Global",
            strCategory: (r.mealType && r.mealType[0]) || "Dinner",
            strTags: (r.tags || []).join(","),
            strMealThumb: sanitizeHttpsImageUrl(r.image),
            rawDummy: r
          })
        )
      )
      .catch(() => {}),
    // SampleAPIs Cookbook (59)
    (typeof getSampleApisRecipes === "function" ? getSampleApisRecipes() : Promise.resolve([]))
      .then((list) => list.forEach(pushUnique))
      .catch(() => {}),
    // TheMealDB popular cuisines + alphabetical slices for wide coverage
    ...["Beef", "Chicken", "Seafood", "Pasta", "Vegetarian", "Breakfast", "Dessert", "Pork", "Lamb"].map((cat) =>
      fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(cat)}`)
        .then((r) => r.json())
        .then((d) =>
          (d.meals || []).slice(0, 35).forEach((m) =>
            pushUnique({
              source: "themealdb-lite",
              idMeal: m.idMeal,
              strMeal: m.strMeal,
              strArea: "Global",
              strCategory: cat,
              strMealThumb: sanitizeHttpsImageUrl(m.strMealThumb)
            })
          )
        )
        .catch(() => {})
    ),
    // Highlighted nations in TheMealDB
    ...["Vietnamese", "Korean", "Japanese", "Chinese", "Thai", "Italian", "French", "Mexican", "Indian", "American", "British", "Spanish"].map((area) =>
      fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`)
        .then((r) => r.json())
        .then((d) =>
          (d.meals || []).slice(0, 24).forEach((m) =>
            pushUnique({
              source: "themealdb-lite",
              idMeal: m.idMeal,
              strMeal: m.strMeal,
              strArea: area,
              strCategory: "Dish",
              strMealThumb: sanitizeHttpsImageUrl(m.strMealThumb)
            })
          )
        )
        .catch(() => {})
    ),
    // TheCocktailDB popular drinks
    fetch("https://www.thecocktaildb.com/api/json/v1/1/filter.php?c=Cocktail")
      .then((r) => r.json())
      .then((d) =>
        (d.drinks || []).slice(0, 40).forEach((dr) =>
          pushUnique({
            source: "thecocktaildb-lite",
            idDrink: dr.idDrink,
            strMeal: dr.strDrink,
            strArea: "Drink",
            strCategory: "Drinks",
            strMealThumb: sanitizeHttpsImageUrl(dr.strDrinkThumb)
          })
        )
      )
      .catch(() => {})
  ];

  await Promise.allSettled(tasks);
  wikiState.catalog = combined;
  wikiState.loadedAll = true;
  wikiState.loading = false;
  renderWikiGrid();
}

function getFilteredWikiItems() {
  return wikiState.catalog.filter((it) => {
    if (wikiState.library !== "all") {
      const normSrc = String(it.source || "").replace("-lite", "");
      if (normSrc !== wikiState.library) return false;
    }
    if (wikiState.style !== "all") {
      const s = wikiState.style.toLowerCase();
      const hay = `${it.strCategory || ""} ${it.strMeal || ""} ${it.strTags || ""}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    if (wikiState.area !== "all") {
      const a = wikiState.area.toLowerCase();
      const hay = `${it.strArea || ""} ${it.strMeal || ""} ${it.strTags || ""}`.toLowerCase();
      if (!hay.includes(a)) return false;
    }
    return fuzzyMatchWikiItem(it, wikiState.query);
  });
}

function renderWikiGrid() {
  const grid = document.getElementById("wiki-grid");
  const badge = document.getElementById("wiki-stats-badge");
  const loadMoreWrap = document.getElementById("wiki-load-more-wrap");
  if (!grid) return;

  const filtered = getFilteredWikiItems();
  if (badge) {
    badge.textContent = `${filtered.length} of ${wikiState.catalog.length} dishes`;
  }
  const shown = filtered.slice(0, wikiState.limit);
  if (loadMoreWrap) {
    loadMoreWrap.classList.toggle("hidden", filtered.length <= wikiState.limit);
  }
  if (!shown.length) {
    grid.innerHTML = `<div class="community-error-box liquid-glass"><h3>No matches in Wiki</h3><p>Try clearing a nation/style chip or switching libraries to "All Libraries".</p></div>`;
    return;
  }

  const libNames = {
    fireclassics: "Classics",
    unitools: "World Atlas",
    bbcgoodfood: "BBC Good Food",
    recipedb: "RecipeDB",
    themealdb: "TheMealDB",
    "themealdb-lite": "TheMealDB",
    dummyjson: "DummyJSON",
    sampleapis: "SampleAPIs",
    thecocktaildb: "CocktailDB",
    "thecocktaildb-lite": "CocktailDB"
  };

  grid.innerHTML = shown
    .map((it, idx) => {
      const cachedPhoto = typeof getCachedWikiPhoto === "function" ? getCachedWikiPhoto(it.strMeal) : "";
      const thumb = it.strMealThumb && it.strMealThumb !== DEFAULT_COVER ? it.strMealThumb : cachedPhoto || DEFAULT_COVER;
      const macros = typeof getWikiCardMacros === "function" ? getWikiCardMacros(it) : null;
      const defaultServings = Math.max(1, parseInt(it.servings || it.rawUnitools?.servings || it.rawRecipeDb?.servings || it.rawDummy?.servings || 4, 10) || 4);
      const needsPhoto = thumb === DEFAULT_COVER;
      const macrosHtml = macros
        ? `<span>${macros.kcal} kcal</span><span>${macros.pro}g protein</span>`
        : "";
      return `
        <article class="wiki-card liquid-glass" data-wiki-title="${escapeHtml(it.strMeal)}">
          <div class="wiki-card-cover">
            <span class="wiki-lib-tag">${escapeHtml(libNames[it.source] || "Global")}</span>
            <img src="${escapeHtml(thumb)}" alt="${escapeHtml(it.strMeal)}" ${needsPhoto ? `data-wiki-photo-needed="${escapeHtml(it.strMeal)}"` : ""} loading="lazy" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
          </div>
          <div class="wiki-card-body">
            <h3 class="wiki-card-title">${escapeHtml(trDish(it.strMeal))}</h3>
            <div class="wiki-card-meta">${escapeHtml(trDish(it.strArea || "Global"))} • ${escapeHtml(trCat(it.strCategory || "Dish"))}</div>
            <div class="wiki-card-macros">${macrosHtml}<span class="wiki-servings-tag">${defaultServings} ${escapeHtml(t("servingPlural", "servings"))}</span></div>
            <div class="wiki-card-actions">
              <button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-wiki-add-idx="${idx}">${escapeHtml(t("addToNew", "+ Add"))}</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
  wikiState._lastShown = shown;
  if (typeof scheduleWikiPhotoResolution === "function") scheduleWikiPhotoResolution();
}

function openWikiOverlay() {
  // v28: Wiki now lives cleanly inside Explore -> Wiki!
  closeMobileSearchPopover();
  const editorOpen = !document.getElementById("editor-modal")?.classList.contains("hidden");
  if (editorOpen) closeEditorModal();
  state.activeCategory = "Community";
  window.__exploreSubTab = "wiki";
  renderCategories();
  renderRecipeGrid();
  if (typeof syncExploreSubtabUI === "function") syncExploreSubtabUI();
  ensureWikiCatalogLoaded();
  renderWikiGrid();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeWikiOverlay() {
  window.__exploreSubTab = "community";
  if (typeof syncExploreSubtabUI === "function") syncExploreSubtabUI();
}

// 6. Admin Studio Auto-Filled Community Verification Queue (Bulk Approve / Reject!)
const adminReviewState = {
  items: [],
  selectedIds: new Set(),
  loadedOnce: false
};

function updateAdminAlertDots() {
  const pendingUsers = (adminState.users || []).filter((u) => u.approvalStatus === "pending").length;
  const pendingReviews = (adminReviewState.items || []).filter((s) => s.status === "pending").length;
  const reviewBtn = document.getElementById("admin-tab-review-btn");
  if (reviewBtn) {
    reviewBtn.innerHTML =
      pendingReviews > 0 ? `Review <span class="admin-pending-banner">${pendingReviews}</span>` : "Review";
  }
  const dot = document.getElementById("admin-alert-dot");
  if (dot) {
    dot.classList.toggle("hidden", !authState.isAdmin || (pendingUsers === 0 && pendingReviews === 0));
  }
}

async function loadAdminReviewQueue({ notify = false } = {}) {
  if (!authState.isAdmin || !window.FireRecipeCloud?.fetchCommunitySubmissions) return;
  const listEl = document.getElementById("admin-review-list");
  if (listEl) listEl.innerHTML = `<div class="admin-empty-note">Loading review queue...</div>`;
  try {
    adminReviewState.items = await window.FireRecipeCloud.fetchCommunitySubmissions();
    adminReviewState.selectedIds.clear();
    adminReviewState.loadedOnce = true;
    renderAdminReviewQueue();
    updateAdminAlertDots();
    const pendingCount = adminReviewState.items.filter((x) => x.status === "pending").length;
    if (notify && pendingCount > 0) {
      showToast(`Admin Alert: ${pendingCount} auto-filled ${pendingCount === 1 ? "dish awaits" : "dishes await"} review.`);
    }
  } catch (err) {
    if (listEl) listEl.innerHTML = `<div class="admin-empty-note">${escapeHtml(err.message || "Failed to load queue.")}</div>`;
  }
}

function syncAdminBulkButtons() {
  const count = adminReviewState.selectedIds.size;
  const approveBtn = document.getElementById("admin-bulk-approve-btn");
  const rejectBtn = document.getElementById("admin-bulk-reject-btn");
  if (approveBtn) {
    approveBtn.disabled = count === 0;
    approveBtn.textContent = count > 0 ? `Approve (${count})` : "Approve";
  }
  if (rejectBtn) {
    rejectBtn.disabled = count === 0;
    rejectBtn.textContent = count > 0 ? `Reject (${count})` : "Reject";
  }
}

function renderAdminReviewQueue() {
  const listEl = document.getElementById("admin-review-list");
  const countEl = document.getElementById("admin-review-count");
  const selectAll = document.getElementById("admin-review-select-all");
  if (!listEl) return;
  const pending = adminReviewState.items.filter((s) => s.status === "pending");
  if (countEl) countEl.textContent = `${pending.length} pending`;
  if (selectAll) {
    selectAll.checked = pending.length > 0 && pending.every((p) => adminReviewState.selectedIds.has(p.submissionId));
  }
  syncAdminBulkButtons();

  if (!pending.length) {
    listEl.innerHTML = `<div class="admin-empty-note">No auto-filled submissions waiting — queue is spotless!</div>`;
    return;
  }

  listEl.innerHTML = pending
    .map((s) => {
      const checked = adminReviewState.selectedIds.has(s.submissionId) ? "checked" : "";
      const dateStr = s.createdAtMs ? new Date(s.createdAtMs).toLocaleDateString([], { month: "short", day: "numeric" }) : "";
      return `
        <div class="admin-list-row admin-review-row">
          <input type="checkbox" class="admin-review-checkbox" data-review-check="${escapeHtml(s.submissionId)}" ${checked} aria-label="Select ${escapeHtml(s.title)}" />
          <img class="admin-review-thumb" src="${escapeHtml(s.photo || DEFAULT_COVER)}" alt="" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
          <div class="admin-review-body">
            <strong>${escapeHtml(s.title)}</strong>
            <small>by ${escapeHtml(s.authorName || "Chef")} • ${escapeHtml(s.sourceLibrary || "Library")}${dateStr ? ` • ${escapeHtml(dateStr)}` : ""}</small>
          </div>
        </div>
      `;
    })
    .join("");
}

// 7. Wire all v25 UI Events safely
(function setupV25Events() {
  // Floating left Cook Assistant button
  document.getElementById("floating-cook-btn")?.addEventListener("click", () => openCookMode(null));

  // Desktop centered sliding nav (Dishes | Favorites | Explore)
  document.getElementById("desktop-sliding-nav")?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-nav-tab]");
    if (!tab) return;
    if (document.body.classList.contains("is-page-new")) closeEditorModal({ fromPopstate: true });
    if (document.body.classList.contains("is-page-account")) closeSettingsModal({ fromPopstate: true });
    state.activeCategory = tab.dataset.navTab;
    renderCategories();
    renderRecipeGrid();
    if (typeof updateSlidingNavIndicators === "function") updateSlidingNavIndicators();
    if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
    if (state.activeCategory === "Community" && !communityState.loadedOnce) {
      loadCommunityFeed({ reset: true });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Dedicated Community search input
  document.getElementById("community-search-input")?.addEventListener("input", (e) => {
    communityState.searchQuery = e.target.value;
    if (state.activeCategory === "Community") renderRecipeGrid();
  });

  // Cookbook Libraries Wiki triggers
  document.getElementById("open-wiki-btn")?.addEventListener("click", openWikiOverlay);
  document.getElementById("editor-open-wiki-btn")?.addEventListener("click", () => {
    openWikiOverlay();
  });
  document.getElementById("close-wiki-btn")?.addEventListener("click", () => closeWikiOverlay());
  document.getElementById("category-pills")?.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-wiki]")) {
      e.stopPropagation();
      openWikiOverlay();
    }
  });

  let wikiTimer = null;
  document.getElementById("wiki-search-input")?.addEventListener("input", (e) => {
    clearTimeout(wikiTimer);
    wikiTimer = setTimeout(() => {
      wikiState.query = e.target.value.trim();
      wikiState.limit = 24;
      renderWikiGrid();
    }, 180);
  });
  document.getElementById("wiki-library-select")?.addEventListener("change", (e) => {
    wikiState.library = e.target.value;
    wikiState.limit = 24;
    renderWikiGrid();
  });
  document.getElementById("wiki-style-chips")?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-wiki-style]");
    if (!chip) return;
    wikiState.style = chip.dataset.wikiStyle;
    wikiState.limit = 24;
    e.currentTarget.querySelectorAll(".discover-chip").forEach((c) => c.classList.toggle("active", c === chip));
    renderWikiGrid();
  });
  document.getElementById("wiki-cuisine-chips")?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-wiki-area]");
    if (!chip) return;
    wikiState.area = chip.dataset.wikiArea;
    wikiState.limit = 24;
    e.currentTarget.querySelectorAll(".discover-chip").forEach((c) => c.classList.toggle("active", c === chip));
    renderWikiGrid();
  });
  document.getElementById("wiki-load-more-btn")?.addEventListener("click", () => {
    wikiState.limit += 24;
    renderWikiGrid();
  });
  document.getElementById("wiki-surprise-btn")?.addEventListener("click", async () => {
    await ensureWikiCatalogLoaded();
    if (!wikiState.catalog.length) return;
    if (typeof openWikiSurpriseModal === "function") openWikiSurpriseModal();
  });
  document.getElementById("wiki-grid")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-wiki-add-idx]");
    if (btn) {
      e.stopPropagation();
      const item = wikiState._lastShown?.[Number(btn.dataset.wikiAddIdx)];
      if (!item) return;
      closeWikiOverlay();
      const editorOpen = !document.getElementById("editor-modal")?.classList.contains("hidden");
      if (!editorOpen) {
        openEditorModal(null);
        setTimeout(() => applyWorldMealToEditor(item), 180);
      } else {
        applyWorldMealToEditor(item);
      }
      return;
    }
    const card = e.target.closest(".wiki-card");
    if (!card) return;
    const addInside = card.querySelector("[data-wiki-add-idx]");
    const item = addInside ? wikiState._lastShown?.[Number(addInside.dataset.wikiAddIdx)] : null;
    if (item && typeof openWikiDishPreview === "function") {
      openWikiDishPreview(item);
    }
  });

  // Admin Studio bulk Community Review listeners
  document.getElementById("admin-refresh-review-btn")?.addEventListener("click", () => loadAdminReviewQueue());
  document.getElementById("admin-review-select-all")?.addEventListener("change", (e) => {
    const pending = adminReviewState.items.filter((s) => s.status === "pending");
    if (e.target.checked) pending.forEach((p) => adminReviewState.selectedIds.add(p.submissionId));
    else adminReviewState.selectedIds.clear();
    renderAdminReviewQueue();
  });
  document.getElementById("admin-review-list")?.addEventListener("change", (e) => {
    const cb = e.target.closest("[data-review-check]");
    if (!cb) return;
    if (cb.checked) adminReviewState.selectedIds.add(cb.dataset.reviewCheck);
    else adminReviewState.selectedIds.delete(cb.dataset.reviewCheck);
    syncAdminBulkButtons();
  });
  const handleBulkDecision = async (decision) => {
    const targets = adminReviewState.items.filter((s) => adminReviewState.selectedIds.has(s.submissionId));
    if (!targets.length || !window.FireRecipeCloud?.bulkReviewCommunitySubmissions) return;
    const res = await window.FireRecipeCloud.bulkReviewCommunitySubmissions(targets, decision, authState.user?.uid);
    showToast(`${decision === "approved" ? "Approved" : "Rejected"} ${res.ok} dish${res.ok === 1 ? "" : "es"}${res.failed ? ` (${res.failed} failed)` : ""}.`);
    await loadAdminReviewQueue();
    if (decision === "approved") loadCommunityFeed({ reset: true });
  };
  document.getElementById("admin-bulk-approve-btn")?.addEventListener("click", () => handleBulkDecision("approved"));
  document.getElementById("admin-bulk-reject-btn")?.addEventListener("click", () => handleBulkDecision("rejected"));

  // Mobile keyboard auto-lift & Walkthrough exact spotlight lock
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
      syncMobileSearchAboveKeyboard();
      if (walkthroughState.active) positionWalkthroughCard(walkthroughState.steps[walkthroughState.index]);
    });
    window.visualViewport.addEventListener("scroll", () => {
      syncMobileSearchAboveKeyboard();
      if (walkthroughState.active) positionWalkthroughCard(walkthroughState.steps[walkthroughState.index]);
    });
  }
  window.addEventListener("scroll", () => {
    if (walkthroughState.active) positionWalkthroughCard(walkthroughState.steps[walkthroughState.index]);
  }, { passive: true });
  window.addEventListener("resize", () => {
    updateSlidingNavIndicators();
    if (walkthroughState.active) positionWalkthroughCard(walkthroughState.steps[walkthroughState.index]);
  });

  // Ensure sliders initialize cleanly on first load
  requestAnimationFrame(updateSlidingNavIndicators);
})();

/* =========================================================
   V26 ENGINE: WORLDCHAT + SCHEDULED ANNOUNCEMENTS,
   SELFIE AVATARS, NAME-CHANGE ALERTS, ADMIN USERS MGMT,
   5 CHIME TONES, A-Z SCRUB BAR, DUPLICATE CLEANUP,
   WIKI AUTO-PHOTO RESOLVER & GUARANTEED MACROS
   ========================================================= */

// 1. Wiki Photo Auto-Resolver (Free CORS Wikipedia/Wikimedia Commons, cached in localStorage)
const WIKI_PHOTO_CACHE_KEY = "fireRecipe_wikiPhotos_v3";
let __wikiPhotoCache = {};
try {
  __wikiPhotoCache = JSON.parse(localStorage.getItem(WIKI_PHOTO_CACHE_KEY) || "{}") || {};
} catch (_) {
  __wikiPhotoCache = {};
}
const __wikiPhotoInFlight = new Set();

function getCachedWikiPhoto(title) {
  const key = String(title || "").toLowerCase().trim();
  const val = __wikiPhotoCache[key];
  return val && val !== "NONE" ? val : "";
}

function saveWikiPhotoCache() {
  try {
    const keys = Object.keys(__wikiPhotoCache);
    if (keys.length > 600) {
      keys.slice(0, keys.length - 600).forEach((k) => delete __wikiPhotoCache[k]);
    }
    localStorage.setItem(WIKI_PHOTO_CACHE_KEY, JSON.stringify(__wikiPhotoCache));
  } catch (_) {}
}

async function fetchBestWikiPhotoForDish(title) {
  const cleanTitle = String(title || "").replace(/\([^)]*\)/g, "").trim();
  if (!cleanTitle) return "";
  // Try Wikipedia REST summary first
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle.replace(/\s+/g, "_"))}`;
    const r = await fetch(url);
    if (r.ok) {
      const d = await r.json();
      const src = d?.thumbnail?.source || "";
      if (src && !/\.svg|cut|diagram|map|logo|icon/i.test(src)) {
        return src.replace(/\/\d+px-/, "/500px-");
      }
    }
  } catch (_) {}

  // Progressive noun-first queries on Wikimedia Commons (strict food-noun match prevents wrong dishes!)
  const stopWords = new Set(["the", "and", "with", "for", "from", "original", "classic", "style", "homemade", "best", "easy", "quick", "dish", "food", "recipe", "bowl", "plate", "dinner", "lunch", "grilled", "baked", "fried", "roasted", "spicy", "creamy", "crispy", "warm", "cold", "sweet", "fresh", "spicy", "handmade"]);
  const rawWords = cleanTitle.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 2);
  const nouns = rawWords.filter((w) => !stopWords.has(w));
  const queries = [cleanTitle];
  if (nouns.length >= 2) queries.push(`${nouns[0]} ${nouns[1]}`);
  if (nouns.length >= 1) queries.push(nouns[0]);
  const matchTerms = nouns.length ? nouns : rawWords;

  for (const qBase of queries) {
    try {
      const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(qBase)}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime&iiurlwidth=500&format=json&origin=*`;
      const r = await fetch(url);
      if (!r.ok) continue;
      const d = await r.json();
      const pages = Object.values(d?.query?.pages || {});
      for (const p of pages) {
        const info = p?.imageinfo?.[0];
        const mime = info?.mime || "";
        const imgUrl = info?.thumburl || info?.url || "";
        const fname = String(p?.title || "").toLowerCase();
        const matchesNoun = matchTerms.some((w) => fname.includes(w));
        if (
          matchesNoun &&
          (mime === "image/jpeg" || mime === "image/png" || mime === "image/webp") &&
          imgUrl &&
          !/diagram|cut|chart|map|logo|icon|flag|menu|sign|poster|book|person|portrait|field|plant|farm/i.test(fname)
        ) {
          return imgUrl;
        }
      }
    } catch (_) {}
  }

  return "";
}

let __wikiPhotoQueue = [];
let __wikiPhotoWorkerRunning = false;

async function runWikiPhotoQueue() {
  if (__wikiPhotoWorkerRunning) return;
  __wikiPhotoWorkerRunning = true;
  while (__wikiPhotoQueue.length > 0) {
    const title = __wikiPhotoQueue.shift();
    const key = String(title || "").toLowerCase().trim();
    if (!key || __wikiPhotoCache[key]) continue;
    __wikiPhotoInFlight.add(key);
    try {
      const found = await fetchBestWikiPhotoForDish(title);
      __wikiPhotoCache[key] = found || "NONE";
      saveWikiPhotoCache();
      if (found) {
        document.querySelectorAll("img[data-wiki-photo-needed]").forEach((el) => {
          if (el.dataset.wikiPhotoNeeded.toLowerCase().trim() === key) {
            el.src = found;
            el.removeAttribute("data-wiki-photo-needed");
          }
        });
      }
    } finally {
      __wikiPhotoInFlight.delete(key);
    }
    // Gentle spacing prevents Wikimedia 429 Too Many Requests!
    await new Promise((r) => setTimeout(r, 260));
  }
  __wikiPhotoWorkerRunning = false;
}

function scheduleWikiPhotoResolution() {
  const imgs = Array.from(document.querySelectorAll("img[data-wiki-photo-needed]")).slice(0, 6);
  imgs.forEach((img) => {
    const title = img.dataset.wikiPhotoNeeded;
    const key = String(title || "").toLowerCase().trim();
    if (!key || __wikiPhotoInFlight.has(key) || __wikiPhotoQueue.includes(title)) return;
    if (__wikiPhotoCache[key] === "NONE") return;
    if (__wikiPhotoCache[key]) {
      img.src = __wikiPhotoCache[key];
      img.removeAttribute("data-wiki-photo-needed");
      return;
    }
    __wikiPhotoQueue.push(title);
  });
  runWikiPhotoQueue();
}

// 2. Real-Only Macros on Wiki Cards (no fake category guesses — servings shown on every card!)
function getWikiCardMacros(it) {
  if (it?.rawUnitools?.nutritionPerServing) {
    const n = it.rawUnitools.nutritionPerServing;
    const kcal = Math.round(Number(n.calories || n.kcal || 0));
    const pro = Math.round(Number(n.proteinG || n.protein || 0));
    if (kcal > 0) return { kcal, pro: pro || 0, estimated: false };
  }
  if (it.rawRecipeDb?.calories && Number(it.rawRecipeDb.calories) > 0) {
    const s = Math.max(1, parseInt(it.rawRecipeDb.servings, 10) || 4);
    return {
      kcal: Math.round(Number(it.rawRecipeDb.calories) / s),
      pro: Math.round((Number(it.rawRecipeDb.protein) || 0) / s),
      estimated: false
    };
  }
  if (it.rawDummy?.caloriesPerServing && Number(it.rawDummy.caloriesPerServing) > 0) {
    const kcal = Math.round(Number(it.rawDummy.caloriesPerServing));
    return {
      kcal,
      pro: Math.max(0, Math.round((kcal * 0.2) / 4)),
      estimated: false
    };
  }
  return null;
}

// 3. Scheduled Announcement Active Checker (used by both top banner & Worldchat pinned King banner!)
function isScheduledAnnouncementActive(cfg) {
  if (!cfg || !cfg.announcementEnabled || !String(cfg.announcement || "").trim()) return false;
  const now = Date.now();
  const start = cfg.announcementStartAt ? Number(cfg.announcementStartAt) : 0;
  const end = cfg.announcementEndAt ? Number(cfg.announcementEndAt) : 0;
  if (start && now < start) return false;
  if (end && now > end) return false;
  return true;
}

function syncScheduledAnnouncementUI() {
  const active = isScheduledAnnouncementActive(remoteAppConfig);
  const msg = String(remoteAppConfig.announcement || "").trim();
  const topBar = document.getElementById("global-announcement-bar");
  const topTxt = document.getElementById("global-announcement-text");
  if (topBar && topTxt) {
    topTxt.textContent = msg;
    topBar.classList.toggle("hidden", !active);
  }
  const wcPin = document.getElementById("worldchat-pinned-banner");
  const wcTxt = document.getElementById("worldchat-pinned-text");
  if (wcPin && wcTxt) {
    wcTxt.textContent = msg;
    wcPin.classList.toggle("hidden", !active);
  }
}

// 4. Real-Time Worldchat (Dishes | Worldchat sub-tab inside Community)
let __worldChatTab = "dishes"; // "dishes" | "chat"
let __worldChatUnsub = null;
const WORLDCHAT_EMOJIS = ["🔥", "❤️", "👍", "😋", "👏"];

function formatRelativeTimeShort(ms) {
  const diff = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function renderWorldChatMessages(msgs) {
  const box = document.getElementById("worldchat-messages");
  if (!box) return;
  if (!msgs.length) {
    box.innerHTML = `<div class="admin-empty-note">No messages in the last 24 hours. Say hello!</div>`;
    return;
  }
  const myUid = authState.user?.uid || "";
  box.innerHTML = msgs
    .map((m) => {
      const isMine = myUid && m.uid === myUid;
      const canDel = isMine || authState.isAdmin;
      const initials = (m.authorName || "C").slice(0, 2).toUpperCase();
      const avatarHtml = m.authorPhotoURL
        ? `<img class="wc-avatar" src="${escapeHtml(m.authorPhotoURL)}" alt="" />`
        : `<span class="wc-avatar">${escapeHtml(initials)}</span>`;
      const activeReactPills = WORLDCHAT_EMOJIS.filter((em) => Array.isArray(m.reactions?.[em]) && m.reactions[em].length > 0)
        .map((em) => {
          const users = m.reactions[em];
          const active = myUid && users.includes(myUid);
          return `<button type="button" class="wc-react-btn ${active ? "is-active" : ""}" data-wc-react="${escapeHtml(em)}" data-wc-id="${escapeHtml(m.id)}">${em} <span>${users.length}</span></button>`;
        })
        .join("");
      const imgHtml = m.imageDataUrl
        ? `<img class="wc-msg-image" src="${escapeHtml(m.imageDataUrl)}" data-lightbox-src="${escapeHtml(m.imageDataUrl)}" alt="Chat photo" loading="lazy" />`
        : "";
      return `
        <div class="wc-msg ${isMine ? "is-mine" : ""}">
          <button type="button" class="wc-avatar-btn" data-open-chef-uid="${escapeHtml(m.uid || "")}" data-open-chef-name="${escapeHtml(m.authorName || "Chef")}" data-open-chef-photo="${escapeHtml(m.authorPhotoURL || "")}" aria-label="View ${escapeHtml(m.authorName || "Chef")}">${avatarHtml}</button>
          <div class="wc-body">
            <div class="wc-line">
              <button type="button" class="wc-author-btn" data-open-chef-uid="${escapeHtml(m.uid || "")}" data-open-chef-name="${escapeHtml(m.authorName || "Chef")}" data-open-chef-photo="${escapeHtml(m.authorPhotoURL || "")}">${escapeHtml(m.authorName)}</button>
              ${m.text ? `<span class="wc-line-text">${escapeHtml(m.text)}</span>` : ""}
              <span class="wc-line-meta">
                <small>${escapeHtml(formatRelativeTimeShort(m.createdAtMs))}</small>
                <button type="button" class="wc-react-add-btn" data-wc-toggle-react="${escapeHtml(m.id)}" title="React">+</button>
                ${canDel ? `<button type="button" class="wc-del-icon-btn" data-wc-del="${escapeHtml(m.id)}" title="Delete message" aria-label="Delete message">×</button>` : ""}
              </span>
            </div>
            ${imgHtml}
            ${activeReactPills ? `<div class="wc-compact-actions">${activeReactPills}</div>` : ""}
            <div class="wc-compact-actions wc-react-drawer hidden" id="wc-react-drawer-${escapeHtml(m.id)}">
              ${WORLDCHAT_EMOJIS.map((em) => `<button type="button" class="wc-react-btn" data-wc-react="${escapeHtml(em)}" data-wc-id="${escapeHtml(m.id)}">${em}</button>`).join("")}
            </div>
          </div>
        </div>
      `;
    })
    .join("");
  box.scrollTop = box.scrollHeight;
}

function syncCommunitySubtabVisibility() {
  if (typeof syncExploreSubtabUI === "function") {
    syncExploreSubtabUI();
    return;
  }
  const inCommunity = state.activeCategory === "Community";
  const toolbar = document.getElementById("community-toolbar");
  const grid = document.getElementById("recipe-grid");
  const loadMore = document.getElementById("community-load-more-wrap");
  if (!inCommunity) {
    grid?.classList.remove("hidden");
    return;
  }
  toolbar?.classList.remove("hidden");
  grid?.classList.remove("hidden");
  loadMore?.classList.toggle("hidden", !communityState.hasMore);
}

// 5. Contact-Style A-Z Scrub Bar for Ultra-Lean List Layout
function syncAzScrubBar() {
  const bar = document.getElementById("az-scrub-bar");
  const grid = document.getElementById("recipe-grid");
  if (!bar || !grid) return;
  const shouldShow = state.viewMode === "list" && state.activeCategory !== "Community" && !grid.classList.contains("hidden");
  bar.classList.toggle("hidden", !shouldShow);
  if (!shouldShow) return;

  const present = new Set();
  grid.querySelectorAll("[data-alpha]").forEach((el) => present.add(el.dataset.alpha));
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split("");
  bar.innerHTML = letters
    .map(
      (L) =>
        `<button type="button" class="az-scrub-letter ${present.has(L) ? "" : "is-empty"}" data-az="${L}">${L}</button>`
    )
    .join("");
}

function jumpToAzLetter(letter) {
  const grid = document.getElementById("recipe-grid");
  if (!grid) return;
  const target = grid.querySelector(`[data-alpha="${letter}"]`);
  const bubble = document.getElementById("az-scrub-bubble");
  if (bubble) {
    bubble.textContent = letter;
    bubble.classList.remove("hidden");
  }
  if (target) {
    target.scrollIntoView({ behavior: "instant", block: "center" });
  }
}

// 6. Duplicate Dishes Cleanup Modal
function findDuplicateGroups() {
  const map = new Map();
  state.recipes.forEach((r) => {
    const key = String(r.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!key) return;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(r);
  });
  return Array.from(map.values()).filter((group) => group.length > 1);
}

function openDuplicatesModal() {
  closeViewDropdown();
  const modal = document.getElementById("duplicates-modal");
  const listEl = document.getElementById("duplicates-list");
  const delBtn = document.getElementById("delete-duplicates-btn");
  if (!modal || !listEl) return;

  const groups = findDuplicateGroups();
  if (!groups.length) {
    listEl.innerHTML = `<div class="admin-empty-note">No duplicate dishes found — your cookbook is spotless!</div>`;
    if (delBtn) delBtn.disabled = true;
  } else {
    const rows = [];
    groups.forEach((group) => {
      // Pre-select extra copies (keep first copy unchecked so user never loses all copies!)
      group.forEach((r, idx) => {
        rows.push(`
          <label class="admin-list-row admin-review-row" style="cursor:pointer;">
            <input type="checkbox" class="admin-review-checkbox dup-check" value="${escapeHtml(r.id)}" ${idx > 0 ? "checked" : ""} />
            <img class="admin-review-thumb" src="${escapeHtml(r.photo || DEFAULT_COVER)}" alt="" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
            <div class="admin-review-body">
              <strong>${escapeHtml(r.title)} ${idx === 0 ? '<span class="subtle-badge">Keep</span>' : ""}</strong>
              <small>${escapeHtml(r.category || "Dish")} • ${(r.ingredients || []).length} ingredients</small>
            </div>
          </label>
        `);
      });
    });
    listEl.innerHTML = rows.join("");
    if (delBtn) delBtn.disabled = false;
  }

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeDuplicatesModal() {
  const modal = document.getElementById("duplicates-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
}

// 7. On-Device Selfie Avatar Compressor (160x160 JPEG ~12 KB — overwrites previous in place!)
function compressAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

// 8. Admin Studio Notifications (Name changes)
async function loadAdminNotificationsUI() {
  const box = document.getElementById("admin-notifications-box");
  if (!box || !authState.isAdmin || !window.FireRecipeCloud?.fetchAdminNotifications) return;
  try {
    const notifs = await window.FireRecipeCloud.fetchAdminNotifications();
    if (!notifs.length) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    box.innerHTML =
      `<strong style="font-size:0.74rem;color:var(--accent-terracotta);text-transform:uppercase;letter-spacing:0.06em;">Recent Name Changes (${notifs.length})</strong>` +
      notifs
        .slice(0, 5)
        .map(
          (n) => `
        <div class="admin-notif-row">
          <span><strong>${escapeHtml(n.oldName || "User")}</strong> → <strong>${escapeHtml(n.newName)}</strong> <small>(${escapeHtml(n.email || n.uid)})</small></span>
          <button type="button" class="mini-link-btn" data-dismiss-notif="${escapeHtml(n.id)}">Dismiss</button>
        </div>`
        )
        .join("");
  } catch (_) {}
}

// 9. Hook into renderRecipeGrid & applyGlobalAppConfig cleanly
const __origRenderRecipeGridV26 = renderRecipeGrid;
renderRecipeGrid = function () {
  __origRenderRecipeGridV26();
  syncCommunitySubtabVisibility();
  syncAzScrubBar();
};

const __origApplyGlobalAppConfigV26 = applyGlobalAppConfig;
applyGlobalAppConfig = function (cfg) {
  __origApplyGlobalAppConfigV26(cfg);
  syncScheduledAnnouncementUI();
};

// 10. Wire all v26 events
(function setupV26Events() {
  // Community Sub-tabs (Dishes | Worldchat)
  document.getElementById("community-subtabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-comm-tab]");
    if (!btn) return;
    __worldChatTab = btn.dataset.commTab;
    document.querySelectorAll("[data-comm-tab]").forEach((b) => {
      const act = b.dataset.commTab === __worldChatTab;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    syncCommunitySubtabVisibility();
  });

  // Worldchat Send / Reactions / Delete / Photo / Lightbox
  document.getElementById("worldchat-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!authState.user) {
      openAuthModal();
      showToast("Sign in to chat in Worldchat.");
      return;
    }
    const inp = document.getElementById("worldchat-input");
    const text = inp?.value.trim() || "";
    const img = window.__wcPendingPhoto || "";
    if (!text && !img) return;
    try {
      await window.FireRecipeCloud.sendWorldChatMessage(authState.user, text, authState.user.photoURL || "", img);
      if (inp) inp.value = "";
      if (typeof clearChatPhotoPreview === "function") clearChatPhotoPreview("wc");
    } catch (err) {
      showToast(err.message || "Could not send message.");
    }
  });
  document.getElementById("worldchat-messages")?.addEventListener("click", async (e) => {
    const lbImg = e.target.closest("[data-lightbox-src]");
    if (lbImg && typeof openChatLightbox === "function") {
      openChatLightbox(lbImg.dataset.lightboxSrc);
      return;
    }
    const toggleBtn = e.target.closest("[data-wc-toggle-react]");
    if (toggleBtn) {
      const dr = document.getElementById(`wc-react-drawer-${toggleBtn.dataset.wcToggleReact}`);
      if (dr) dr.classList.toggle("hidden");
      return;
    }
    const reactBtn = e.target.closest("[data-wc-react]");
    if (reactBtn) {
      if (!authState.user) {
        openAuthModal();
        showToast("Sign in to react to messages.");
        return;
      }
      try {
        await window.FireRecipeCloud.toggleWorldChatReaction(reactBtn.dataset.wcId, reactBtn.dataset.wcReact, authState.user.uid);
      } catch (_) {}
      return;
    }
    const delBtn = e.target.closest("[data-wc-del]");
    if (delBtn) {
      try {
        await window.FireRecipeCloud.deleteWorldChatMessage(delBtn.dataset.wcDel);
        showToast("Message deleted.");
      } catch (err) {
        showToast(err?.message || "Could not delete message.");
      }
    }
  });

  // Sort By chips in View Dropdown (+ auto A-Z when switching to List!)
  document.querySelectorAll("[data-sort-by]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sortBy = btn.dataset.sortBy;
      document.querySelectorAll("[data-sort-by]").forEach((b) => b.classList.toggle("active", b === btn));
      renderRecipeGrid();
    });
  });
  document.querySelectorAll("#view-dropdown-menu [data-view='list']").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sortBy = "az";
      document.querySelectorAll("[data-sort-by]").forEach((b) => b.classList.toggle("active", b.dataset.sortBy === "az"));
      setTimeout(syncAzScrubBar, 50);
    });
  });

  // A-Z Scrub Bar pointer drag & tap
  const azBar = document.getElementById("az-scrub-bar");
  const handleAzPoint = (clientY) => {
    if (!azBar) return;
    const el = document.elementFromPoint(azBar.getBoundingClientRect().left + 8, clientY);
    const L = el?.dataset?.az;
    if (L) jumpToAzLetter(L);
  };
  let azDragging = false;
  azBar?.addEventListener("pointerdown", (e) => {
    azDragging = true;
    azBar.setPointerCapture?.(e.pointerId);
    handleAzPoint(e.clientY);
  });
  azBar?.addEventListener("pointermove", (e) => {
    if (azDragging) handleAzPoint(e.clientY);
  });
  const endAz = () => {
    azDragging = false;
    setTimeout(() => document.getElementById("az-scrub-bubble")?.classList.add("hidden"), 320);
  };
  azBar?.addEventListener("pointerup", endAz);
  azBar?.addEventListener("pointercancel", endAz);

  // Duplicates Cleanup modal & triggers
  document.getElementById("open-duplicates-btn")?.addEventListener("click", openDuplicatesModal);
  document.getElementById("settings-cleanup-dupes-btn")?.addEventListener("click", () => {
    closeSettingsModal({ restoreFocus: false });
    setTimeout(openDuplicatesModal, 180);
  });
  document.getElementById("close-duplicates-btn")?.addEventListener("click", closeDuplicatesModal);
  document.getElementById("delete-duplicates-btn")?.addEventListener("click", () => {
    const ids = new Set(Array.from(document.querySelectorAll(".dup-check:checked")).map((c) => c.value));
    if (!ids.size) return;
    state.recipes = state.recipes.filter((r) => !ids.has(r.id));
    saveRecipes();
    ids.forEach((id) => {
      if (authState.user && window.FireRecipeCloud?.deleteRecipeDoc) {
        window.FireRecipeCloud.deleteRecipeDoc(authState.user.uid, id).catch(() => {});
      }
    });
    renderRecipeGrid();
    closeDuplicatesModal();
    showToast(`Removed ${ids.size} duplicate dish${ids.size === 1 ? "" : "es"}.`);
  });

  // Clear Local Dishes button (with safe confirmation)
  document.getElementById("clear-local-dishes-btn")?.addEventListener("click", () => {
    if (!confirm("Clear ALL dishes saved locally in this browser? (Cloud copies in your account stay untouched.)")) return;
    state.recipes = [];
    saveRecipes();
    renderRecipeGrid();
    showToast("Cleared local dishes.");
  });

  // Timer Chime Sound Selector
  const chimeSel = document.getElementById("chime-sound-select");
  if (chimeSel) {
    chimeSel.value = state.settings.chimeTone || "bell";
    chimeSel.addEventListener("change", () => {
      state.settings.chimeTone = chimeSel.value;
      saveSettings();
      playKitchenChime({ test: true, toneOverride: chimeSel.value });
    });
  }

  // Selfie Avatar Upload + Remove (overwrites photoURL in place to save space!)
  document.getElementById("settings-avatar-file-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file || !authState.user) return;
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      await window.FireRecipeCloud.updateUserPhotoURL(authState.user, dataUrl);
      authState.user.photoURL = dataUrl;
      if (typeof communityState !== "undefined" && Array.isArray(communityState.posts)) {
        communityState.posts.forEach((p) => {
          if (p.authorUid === authState.user.uid) p.authorPhotoURL = dataUrl;
        });
        if (state.activeCategory === "Community") renderRecipeGrid();
      }
      updateAccountUI();
      document.getElementById("remove-avatar-btn")?.classList.remove("hidden");
      showToast("Selfie avatar synced everywhere!");
    } catch (err) {
      showToast(err.message || "Could not upload selfie.");
    } finally {
      e.target.value = "";
    }
  });
  document.getElementById("remove-avatar-btn")?.addEventListener("click", async () => {
    if (!authState.user) return;
    try {
      await window.FireRecipeCloud.updateUserPhotoURL(authState.user, "");
      authState.user.photoURL = "";
      if (typeof communityState !== "undefined" && Array.isArray(communityState.posts)) {
        communityState.posts.forEach((p) => {
          if (p.authorUid === authState.user.uid) p.authorPhotoURL = "";
        });
        if (state.activeCategory === "Community") renderRecipeGrid();
      }
      updateAccountUI();
      document.getElementById("remove-avatar-btn")?.classList.add("hidden");
      showToast("Avatar removed everywhere.");
    } catch (_) {}
  });

  // Inline Display Name Editor + Admin Notification
  document.getElementById("edit-display-name-btn")?.addEventListener("click", () => {
    const form = document.getElementById("inline-name-edit-form");
    const inp = document.getElementById("inline-name-edit-input");
    if (!form || !inp) return;
    inp.value = authState.user?.displayName || "";
    form.classList.remove("hidden");
    inp.focus();
  });
  document.getElementById("inline-name-cancel-btn")?.addEventListener("click", () => {
    document.getElementById("inline-name-edit-form")?.classList.add("hidden");
  });
  document.getElementById("inline-name-edit-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!authState.user) return;
    const newName = document.getElementById("inline-name-edit-input")?.value.trim();
    if (!newName) return;
    const oldName = authState.user.displayName || "";
    try {
      const saved = await window.FireRecipeCloud.updateUserDisplayName(authState.user, newName, oldName);
      authState.user.displayName = saved;
      // Reflect updated username immediately on already-loaded Community posts!
      if (typeof communityState !== "undefined" && Array.isArray(communityState.posts)) {
        communityState.posts.forEach((p) => {
          if (p.authorUid === authState.user.uid) p.authorName = saved;
        });
        if (state.activeCategory === "Community") renderRecipeGrid();
      }
      updateAccountUI();
      document.getElementById("inline-name-edit-form")?.classList.add("hidden");
      showToast("Name updated across your profile & Community posts!");
    } catch (err) {
      showToast(err.message || "Could not update name.");
    }
  });

  // Admin Notifications dismiss
  document.getElementById("admin-notifications-box")?.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-dismiss-notif]");
    if (!btn) return;
    await window.FireRecipeCloud.deleteAdminNotification(btn.dataset.dismissNotif).catch(() => {});
    loadAdminNotificationsUI();
  });
  document.getElementById("open-admin-studio-btn")?.addEventListener("click", () => {
    setTimeout(loadAdminNotificationsUI, 350);
  });

  // Sync scheduled announcement every 30s in case a start/end time rolls over while app is open
  setInterval(syncScheduledAnnouncementUI, 30000);
  syncScheduledAnnouncementUI();
})();

// Admin Users inline Edit Name + Delete Profile handler
document.getElementById("admin-users-list")?.addEventListener("click", async (e) => {
  const editBtn = e.target.closest("[data-admin-edit-user]");
  if (editBtn) {
    const uid = editBtn.dataset.adminEditUser;
    const cur = editBtn.dataset.currentName || "";
    const next = prompt("Edit user display name:", cur);
    if (!next || !next.trim() || next.trim() === cur) return;
    try {
      await window.FireRecipeCloud.adminUpdateUserDisplayName(uid, next.trim());
      showToast(`Updated name to "${next.trim()}".`);
      loadAdminUsers();
    } catch (err) {
      showToast(err.message || "Could not update user.");
    }
    return;
  }
  const delBtn = e.target.closest("[data-admin-delete-user]");
  if (delBtn) {
    const uid = delBtn.dataset.adminDeleteUser;
    const name = delBtn.dataset.userName || uid;
    if (!confirm(`Remove "${name}"'s Firestore profile? (Use Firebase Auth ↗ link to delete their login email.)`)) return;
    try {
      await window.FireRecipeCloud.adminDeleteUserProfile(uid);
      showToast(`Deleted profile for "${name}".`);
      loadAdminUsers();
    } catch (err) {
      showToast(err.message || "Could not delete profile.");
    }
  }
});

/* =========================================================
   V27 ENGINE: BBC GOOD FOOD (1,617), OPENVERSE PHOTO SEARCH,
   3D WORLDCHAT POPOVER + UNREAD BADGE/TING, ADMIN PIN & PURGE,
   LIVE CLASSICS SYNC, ACCENT COLOR PICKER & POST-SIGNUP SETUP
   ========================================================= */

// 1. BBC Good Food Open Collection Loader (1,617 real detailed recipes!)
let __bbcCache = null;
let __bbcPromise = null;
async function getBbcGoodFoodRecipes() {
  if (__bbcCache) return __bbcCache;
  if (__bbcPromise) return __bbcPromise;
  __bbcPromise = fetch("https://raw.githubusercontent.com/sami9644/Food-recipes-json-file/main/recipes.json")
    .then((r) => r.json())
    .then((raw) => {
      const arr = Array.isArray(raw) ? raw : [];
      __bbcCache = arr
        .filter((d) => d && d.Name)
        .map((d) => {
          const hay = `${d.Name} ${d.Description || ""}`.toLowerCase();
          let cat = "Dinner";
          if (/cake|cookie|tart|pie|brownie|pudding|mousse|dessert|chocolate/.test(hay)) cat = "Dessert";
          else if (/breakfast|pancake|egg|omelette|toast|muffin|porridge/.test(hay)) cat = "Breakfast";
          else if (/salad|sandwich|soup|lunch/.test(hay)) cat = "Lunch";
          else if (/drink|cocktail|punch|smoothie|tea/.test(hay)) cat = "Drinks";
          else if (/steak|beef/.test(hay)) cat = "Steak";
          else if (/chicken/.test(hay)) cat = "Chicken";
          else if (/fish|salmon|prawn|shrimp|seafood/.test(hay)) cat = "Seafood";
          else if (/pasta|spaghetti|noodle/.test(hay)) cat = "Pasta";
          else if (/vegetarian|vegan|eggplant|halloumi|bean|lentil/.test(hay)) cat = "Vegetarian";
          return {
            source: "bbcgoodfood",
            strMeal: String(d.Name).trim(),
            strArea: "British",
            strCategory: cat,
            strTags: `${cat},BBC Good Food`,
            strMealThumb: DEFAULT_COVER,
            rawBbc: d
          };
        });
      return __bbcCache;
    })
    .catch(() => {
      __bbcPromise = null;
      return [];
    });
  return __bbcPromise;
}

// 2. Culinary-First Free Zero-Key Image Search (TheMealDB → Local → Wikimedia → Food-Strict Openverse!)
const PHOTO_STRICT_REJECT_RE = /butcher|shop|store|market|supermarket|grocery|canned|tin\b|tins\b|packaging|package|box\b|label|brand|logo|icon|sign|restaurant|storefront|building|truck|van\b|street|factory|warehouse|carcass|slaughter|diagram|chart|map\b|flag\b|portrait|chef|emeril|person|people|face|selfie|author|host|tv\b|book|cover|poster|svg|menu|armour|potted|spam\b/i;
const PHOTO_FOOD_HINT_RE = /dish|food|meal|recipe|plate|bowl|cooked|grilled|fried|roasted|baked|steak|beef|pork|lamb|chicken|salmon|fish|shrimp|soup|stew|salad|pasta|noodle|rice|curry|burger|taco|pizza|dessert|cake|cookie|bread|sauce|bbq|barbecue|braised|seared|roasted|saute/i;

function mapGenericIngredientQueries(cleanQ) {
  const low = cleanQ.toLowerCase();
  if (/^(meat|meats|red meat)$/.test(low)) return ["beef", "pork", "lamb"];
  if (/^(seafood|fish)$/.test(low)) return ["salmon", "shrimp", "fish"];
  if (/^(veggie|vegetable|vegetables|vegetarian)$/.test(low)) return ["mushroom", "eggplant", "tofu"];
  if (/^(noodle|noodles)$/.test(low)) return ["noodles", "pasta", "ramen"];
  return [cleanQ];
}

async function searchOpenversePhotos(query, limit = 8) {
  const q = String(query || "").trim();
  if (!q) return [];
  const cleanQ = q.replace(/\b(food|recipe|dish|meal|cooked)\b/gi, "").trim() || q;
  const lowQ = cleanQ.toLowerCase();
  const stopWords = new Set(["the", "and", "with", "for", "from", "food", "recipe", "dish", "meal", "cooked"]);
  const kw = lowQ.replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w));
  const results = [];
  const seen = new Set();
  const pushHit = (hit) => {
    const thumb = String(hit?.thumb || hit?.url || "").trim();
    if (!thumb || !/^https:\/\//i.test(thumb) || seen.has(thumb)) return;
    if (/\.svg($|\?)/i.test(thumb)) return;
    if (PHOTO_STRICT_REJECT_RE.test(thumb)) return;
    seen.add(thumb);
    results.push({ title: hit.title || cleanQ, thumb, url: thumb });
  };
  const abortAfter = (ms) => {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  };

  // 1. TheMealDB curated real plated dish search (fastest & most appetizing!)
  try {
    const sRes = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(cleanQ)}`, { signal: abortAfter(3500) });
    if (sRes.ok) {
      const d = await sRes.json();
      (d.meals || []).slice(0, limit).forEach((m) => {
        if (m.strMealThumb) pushHit({ title: m.strMeal || cleanQ, thumb: m.strMealThumb });
      });
    }
  } catch (_) {}

  // 1b. Generic single-word ingredient boost (e.g. "meat" -> beef/pork/lamb plated meals!)
  if (results.length < limit) {
    const ingTerms = mapGenericIngredientQueries(cleanQ);
    await Promise.all(
      ingTerms.slice(0, 3).map(async (ing) => {
        try {
          const r = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ing)}`, { signal: abortAfter(3500) });
          if (!r.ok) return;
          const d = await r.json();
          (d.meals || []).slice(0, 4).forEach((m) => {
            if (m.strMealThumb) pushHit({ title: m.strMeal || ing, thumb: m.strMealThumb });
          });
        } catch (_) {}
      })
    );
  }

  // 2. Local saved/classic FireRecipe photos matching query
  if (results.length < limit && Array.isArray(state?.recipes)) {
    state.recipes.forEach((r) => {
      if (!r?.photo || !/^https:\/\//i.test(r.photo)) return;
      const hay = `${r.title || ""} ${r.category || ""} ${(r.tags || []).join(" ")}`.toLowerCase();
      if (hay.includes(lowQ) || (kw.length > 0 && kw.some((w) => hay.includes(w)))) {
        pushHit({ title: r.title, thumb: r.photo });
      }
    });
  }

  // 3. Wikimedia Commons cooked-dish thumbnail fallback (strictly rejects shops/tins/portraits!)
  if (results.length < limit) {
    try {
      const wmUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQ + " cooked dish meal")}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=500&format=json&origin=*`;
      const d = await fetch(wmUrl, { signal: abortAfter(3800) }).then((r) => r.json());
      Object.values(d?.query?.pages || {}).forEach((p) => {
        const info = p?.imageinfo?.[0];
        const mime = info?.mime || "";
        const titleTxt = String(p?.title || "").replace(/^File:/i, "");
        const tUrl = info?.thumburl || info?.url || "";
        if (!/^image\/(jpeg|png|webp)$/i.test(mime)) return;
        if (!tUrl || PHOTO_STRICT_REJECT_RE.test(titleTxt)) return;
        pushHit({ title: titleTxt, thumb: tUrl });
      });
    } catch (_) {}
  }

  // 4. Openverse strictly food-filtered fallback (only if still fewer than limit hits!)
  if (results.length < limit) {
    try {
      const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(cleanQ + " cooked dish meal")}&page_size=14&mature=false`, { signal: abortAfter(3500) });
      if (r.ok) {
        const d = await r.json();
        (d.results || []).forEach((it) => {
          const meta = `${it.title || ""} ${(it.tags || []).map((t) => t.name || t).join(" ")}`.toLowerCase();
          if (PHOTO_STRICT_REJECT_RE.test(meta)) return;
          if (!PHOTO_FOOD_HINT_RE.test(meta)) return;
          if (kw.length > 0 && !kw.some((w) => meta.includes(w)) && !/^(meat|seafood|fish|veggie)$/.test(lowQ)) return;
          pushHit({ title: it.title || cleanQ, thumb: it.thumbnail || it.url || "" });
        });
      }
    } catch (_) {}
  }

  return results.slice(0, limit);
}

// Keep Wiki photo resolver on the exact same culinary-first pipeline!
const __origFetchBestWikiPhotoV27 = fetchBestWikiPhotoForDish;
fetchBestWikiPhotoForDish = async function (title) {
  const cleanTitle = String(title || "").replace(/\([^)]*\)/g, "").trim();
  const hits = await searchOpenversePhotos(cleanTitle, 4);
  if (hits.length > 0) return hits[0].thumb;
  return __origFetchBestWikiPhotoV27(title);
};

// 3. Soft "Ting" Notification Chime for New Worldchat Messages
function playChatTingChime() {
  try {
    if (!state.settings.timerSound) return;
    const ctx = getAlarmAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1318.5, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  } catch (_) {}
}

// 4. Floating 3D Worldchat Popover + Unread Badge + Admin Pin & Purge
let __wcPopoverOpen = false;
let __wcUnreadCount = 0;
let __wcLastSeenIds = new Set();
let __wcInitialSnapshotDone = false;
let __wcGlobalUnsub = null;

function updateWcUnreadBadge() {
  const badge = document.getElementById("worldchat-unread-badge");
  if (!badge) return;
  if (__wcUnreadCount > 0 && !__wcPopoverOpen) {
    badge.textContent = __wcUnreadCount > 99 ? "99+" : String(__wcUnreadCount);
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

function syncWcAdminButtons() {
  const isAuthedAdmin = Boolean(authState.user && authState.isAdmin);
  const bar = document.getElementById("wc-admin-bar");
  const pinBtn = document.getElementById("wc-admin-pin-toggle");
  const purgeBtn = document.getElementById("wc-admin-purge-btn");
  const clearAllBtn = document.getElementById("wc-admin-clear-all-btn");
  if (bar) bar.classList.toggle("hidden", !isAuthedAdmin);
  if (pinBtn) pinBtn.classList.toggle("hidden", !isAuthedAdmin);
  if (purgeBtn) purgeBtn.classList.toggle("hidden", !isAuthedAdmin);
  if (clearAllBtn) clearAllBtn.classList.toggle("hidden", !isAuthedAdmin);
}

function syncChatGuestState() {
  const isReady = Boolean(authState.user && isUserApproved());
  const gate = document.getElementById("chat-guest-gate");
  const worldPanel = document.getElementById("chat-world-panel");
  const friendsPanel = document.getElementById("chat-friends-panel");
  const tabs = document.querySelector(".chat-mode-tabs");
  if (!isReady) {
    if (__wcGlobalUnsub) { __wcGlobalUnsub(); __wcGlobalUnsub = null; }
    __wcInitialSnapshotDone = false;
    __wcUnreadCount = 0;
    updateWcUnreadBadge();
    const msgBox = document.getElementById("worldchat-messages");
    if (msgBox) msgBox.innerHTML = "";
    gate?.classList.remove("hidden");
    worldPanel?.classList.add("hidden");
    friendsPanel?.classList.add("hidden");
    tabs?.classList.add("hidden");
    syncWcAdminButtons();
    return false;
  }
  gate?.classList.add("hidden");
  tabs?.classList.remove("hidden");
  worldPanel?.classList.toggle("hidden", __socialState.chatMode !== "world");
  friendsPanel?.classList.toggle("hidden", __socialState.chatMode !== "friends");
  syncWcAdminButtons();
  return true;
}

function startGlobalWorldChatWatcher() {
  if (!syncChatGuestState()) return;
  if (__wcGlobalUnsub || !window.FireRecipeCloud?.subscribeWorldChat) return;
  __wcGlobalUnsub = window.FireRecipeCloud.subscribeWorldChat(
    (msgs) => {
      renderWorldChatMessages(msgs);
      const myUid = authState.user?.uid || "";
      if (!__wcInitialSnapshotDone) {
        msgs.forEach((m) => __wcLastSeenIds.add(m.id));
        __wcInitialSnapshotDone = true;
        return;
      }
      let newIncoming = 0;
      msgs.forEach((m) => {
        if (!__wcLastSeenIds.has(m.id)) {
          __wcLastSeenIds.add(m.id);
          if (!myUid || m.uid !== myUid) newIncoming += 1;
        }
      });
      if (newIncoming > 0 && !__wcPopoverOpen) {
        __wcUnreadCount += newIncoming;
        updateWcUnreadBadge();
        playChatTingChime();
      }
    },
    (err) => {
      const box = document.getElementById("worldchat-messages");
      const msg = String(err || "");
      const friendly = /permission/i.test(msg)
        ? "Worldchat unlocks once updated firestore.rules are published in Firebase Console."
        : msg || "Worldchat unavailable right now.";
      if (box) box.innerHTML = `<div class="admin-empty-note">${escapeHtml(friendly)}</div>`;
    }
  );
}

function openWorldChatPopover() {
  const pop = document.getElementById("worldchat-popover");
  if (!pop) return;
  if (typeof closeRadioExpanded === "function") closeRadioExpanded({ restoreFocus: false });
  __wcPopoverOpen = true;
  __wcUnreadCount = 0;
  updateWcUnreadBadge();
  syncWcAdminButtons();
  syncScheduledAnnouncementUI();
  pop.classList.remove("hidden");
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
  if (syncChatGuestState()) {
    startGlobalWorldChatWatcher();
    if (__socialState.chatMode === "friends") loadFriendsDirectory();
  }
  setTimeout(() => {
    const box = document.getElementById("worldchat-messages");
    if (box) box.scrollTop = box.scrollHeight;
  }, 60);
}

function closeWorldChatPopover() {
  const pop = document.getElementById("worldchat-popover");
  if (!pop) return;
  __wcPopoverOpen = false;
  pop.classList.add("hidden");
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

// 5. Custom Accent Color System (6 Swatches + Hex Picker, Synced to Account!)
function hexToRgba(hex, alpha) {
  const h = String(hex || "#d45b30").replace("#", "");
  if (h.length !== 6) return `rgba(212, 91, 48, ${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyAccentColor(hex) {
  const clean = /^#[0-9a-fA-F]{6}$/.test(String(hex || "")) ? hex : "#d45b30";
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const root = document.documentElement;
  root.style.setProperty("--accent-terracotta", clean);
  root.style.setProperty("--accent-terracotta-soft", `rgba(${r}, ${g}, ${b}, 0.16)`);
  root.style.setProperty("--aura-1", `rgba(${r}, ${g}, ${b}, 0.34)`);
  root.style.setProperty("--aura-2", `rgba(${Math.min(255, r + 28)}, ${Math.min(255, g + 22)}, ${Math.min(255, b + 18)}, 0.24)`);
  const resolvedTheme = root.getAttribute("data-theme") || "dark";
  if (resolvedTheme === "light") {
    const bgR = Math.round(248 * 0.92 + r * 0.08);
    const bgG = Math.round(245 * 0.92 + g * 0.08);
    const bgB = Math.round(241 * 0.92 + b * 0.08);
    root.style.setProperty("--bg-base", `rgb(${bgR}, ${bgG}, ${bgB})`);
  } else {
    const bgR = Math.round(16 * 0.88 + r * 0.12);
    const bgG = Math.round(13 * 0.88 + g * 0.12);
    const bgB = Math.round(12 * 0.88 + b * 0.12);
    root.style.setProperty("--bg-base", `rgb(${bgR}, ${bgG}, ${bgB})`);
  }
  document.querySelectorAll("[data-accent-hex]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.accentHex.toLowerCase() === clean.toLowerCase());
  });
  ["accent-color-picker", "setup-accent-color-picker"].forEach((id) => {
    const inp = document.getElementById(id);
    if (inp) inp.value = clean;
  });
}

// 6. Post-Signup Appearance & Theme Modal
function openAppearanceSetupModal() {
  const modal = document.getElementById("appearance-setup-modal");
  if (!modal) return;
  applyAccentColor(state.settings.accentColor || "#d45b30");
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeAppearanceSetupModal() {
  const modal = document.getElementById("appearance-setup-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  if (!getTopOpenModalEl()) document.body.style.overflow = "";
}

// 7. Merge Admin Studio Classics into live FIRE_CLASSICS library!
const __origApplyRemoteStartersV27 = applyRemoteStarterDishesToLibrary;
applyRemoteStarterDishesToLibrary = function (starters) {
  __origApplyRemoteStartersV27(starters);
  if (Array.isArray(starters) && typeof FIRE_CLASSICS !== "undefined") {
    const ordered = sortStartersByOrder(starters);
    // Insert reversed so unshift preserves sortOrder 0..n at the top
    [...ordered].reverse().forEach((st) => {
      if (!st?.title) return;
      const entry = {
        source: "fireclassics",
        id: st.id,
        strMeal: st.title,
        strArea: (st.tags && st.tags[1]) || "Global",
        strCategory: st.category || "Dinner",
        strTags: (st.tags || []).join(","),
        strMealThumb: st.photo || DEFAULT_COVER,
        prepMinutes: st.prepMinutes || 15,
        cookMinutes: st.cookMinutes || 20,
        servings: st.servings || 4,
        sortOrder: Number.isFinite(Number(st.sortOrder)) ? Number(st.sortOrder) : 9999,
        ingredients: st.ingredients || [],
        steps: st.steps || []
      };
      const idx = FIRE_CLASSICS.findIndex(
        (x) => (x.id && x.id === st.id) || x.strMeal.toLowerCase() === st.title.toLowerCase()
      );
      if (idx >= 0) FIRE_CLASSICS.splice(idx, 1);
      FIRE_CLASSICS.unshift(entry);
    });
  }
};

// 8. Wire all v27 Events
(function setupV27Events() {
  // Apply saved accent color immediately
  applyAccentColor(state.settings.accentColor || "#d45b30");

  // 3D Floating Worldchat Orb toggle
  document.getElementById("floating-chat-btn")?.addEventListener("click", () => {
    const pop = document.getElementById("worldchat-popover");
    if (pop && !pop.classList.contains("hidden")) closeWorldChatPopover();
    else openWorldChatPopover();
  });
  document.getElementById("close-worldchat-btn")?.addEventListener("click", closeWorldChatPopover);

  // Admin inline Announcement Pin inside Worldchat (simple 1-24h duration!)
  document.getElementById("wc-admin-pin-toggle")?.addEventListener("click", () => {
    const form = document.getElementById("wc-admin-pin-form");
    if (!form) return;
    form.classList.toggle("hidden");
    if (!form.classList.contains("hidden")) syncAdminConfigFormUI();
  });
  document.getElementById("wc-admin-pin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = document.getElementById("admin-cfg-announcement-text")?.value.trim() || "";
    const rawHrs = Number(document.getElementById("wc-pin-hours-select")?.value) || 6;
    const hours = Math.max(1, Math.min(24, rawHrs));
    const nowMs = Date.now();
    const patch = {
      announcementEnabled: Boolean(text),
      announcement: text,
      announcementStartAt: text ? nowMs : null,
      announcementEndAt: text ? nowMs + hours * 60 * 60 * 1000 : null
    };
    try {
      await window.FireRecipeCloud.updateAppConfig(patch);
      applyGlobalAppConfig(patch);
      document.getElementById("wc-admin-pin-form")?.classList.add("hidden");
      showToast(text ? `Pinned for ${hours}h!` : "Pin cleared.");
    } catch (err) {
      showToast(err.message || "Could not pin announcement.");
    }
  });
  document.getElementById("wc-clear-pin-btn")?.addEventListener("click", async () => {
    const patch = { announcementEnabled: false, announcement: "", announcementStartAt: null, announcementEndAt: null };
    try {
      await window.FireRecipeCloud.updateAppConfig(patch);
      applyGlobalAppConfig(patch);
      document.getElementById("wc-admin-pin-form")?.classList.add("hidden");
      showToast("Announcement cleared.");
    } catch (_) {}
  });

  // Free Spark Manual Chat Purge (inside Worldchat AND Admin Studio -> Reports)
  const runChatPurge = async (onlyExpired) => {
    const label = onlyExpired ? "all expired (24h+) messages" : "ALL Worldchat history";
    if (!confirm(`Delete ${label} from Firestore?`)) return;
    try {
      const res = await window.FireRecipeCloud.purgeWorldChat({ onlyExpired });
      showToast(`Purged ${res.deleted} chat message${res.deleted === 1 ? "" : "s"}.`);
    } catch (err) {
      showToast(err.message || "Could not purge chat.");
    }
  };
  document.getElementById("wc-admin-purge-btn")?.addEventListener("click", () => runChatPurge(true));
  document.getElementById("admin-purge-expired-chat-btn")?.addEventListener("click", () => runChatPurge(true));
  document.getElementById("admin-purge-all-chat-btn")?.addEventListener("click", () => runChatPurge(false));

  // Online Photo Search inside #photo-url-input (Culinary-first + dead-image pruning!)
  const runEditorPhotoSearch = async () => {
    const inp = document.getElementById("photo-url-input");
    const box = document.getElementById("photo-search-results");
    if (!inp || !box) return;
    const val = inp.value.trim();
    if (/^https?:\/\//i.test(val)) {
      setEditorPhotoPreview(val, "Loaded image URL.");
      box.classList.add("hidden");
      return;
    }
    const q = val || document.getElementById("recipe-title-input")?.value.trim();
    if (!q) {
      showToast("Type a dish name or keyword to search photos.");
      return;
    }
    box.classList.remove("hidden");
    box.innerHTML = `<div class="admin-empty-note" style="grid-column:1/-1;">Searching dish photos for "${escapeHtml(q)}"...</div>`;
    const hits = await searchOpenversePhotos(q, 8);
    if (!hits.length) {
      box.innerHTML = `<div class="admin-empty-note" style="grid-column:1/-1;">No matching dish photos found. Try a simpler word!</div>`;
      return;
    }
    box.innerHTML = hits
      .map(
        (h) =>
          `<button type="button" class="photo-pick-btn" data-pick-photo="${escapeHtml(h.thumb)}" title="${escapeHtml(h.title)}"><img src="${escapeHtml(h.thumb)}" alt="${escapeHtml(h.title)}" loading="lazy" /></button>`
      )
      .join("");
    box.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", () => {
        img.closest(".photo-pick-btn")?.remove();
        if (!box.querySelector(".photo-pick-btn")) {
          box.innerHTML = `<div class="admin-empty-note" style="grid-column:1/-1;">No loadable dish photos found. Try another dish name!</div>`;
        }
      }, { once: true });
    });
  };
  document.getElementById("photo-search-btn")?.addEventListener("click", runEditorPhotoSearch);
  document.getElementById("photo-url-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runEditorPhotoSearch();
    }
  });
  document.getElementById("photo-search-results")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-photo]");
    if (!btn) return;
    const url = btn.dataset.pickPhoto;
    const inp = document.getElementById("photo-url-input");
    if (inp) inp.value = url;
    state.editorPhotoData = "";
    setEditorPhotoPreview(url, "Selected online dish photo!");
    document.getElementById("photo-search-results")?.classList.add("hidden");
  });

  // Accent Color Swatches & Custom Hex Picker (Settings + Post-Signup Setup!)
  document.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-accent-hex]");
    if (!sw) return;
    const hex = sw.dataset.accentHex;
    state.settings.accentColor = hex;
    saveSettings();
    applyAccentColor(hex);
  });
  ["accent-color-picker", "setup-accent-color-picker"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", (e) => {
      const hex = e.target.value;
      state.settings.accentColor = hex;
      saveSettings();
      applyAccentColor(hex);
    });
  });

  // Post-signup Appearance setup modal buttons
  document.getElementById("close-appearance-setup-btn")?.addEventListener("click", closeAppearanceSetupModal);
  document.getElementById("save-appearance-setup-btn")?.addEventListener("click", () => {
    saveSettings();
    closeAppearanceSetupModal();
    showToast("Appearance saved to your kitchen!");
  });

  // Show post-signup Appearance modal right after completing Sign Up
  document.getElementById("auth-form")?.addEventListener("submit", () => {
    if (authState.mode === "signup") {
      setTimeout(() => {
        if (authState.user && !document.getElementById("pending-approval-modal")?.classList.contains("hidden") === false) {
          openAppearanceSetupModal();
        }
      }, 1100);
    }
  });

  // Keep Admin buttons in Worldchat synced whenever cloud status refreshes
  window.addEventListener("firerecipe:cloud-ready", () => {
    setTimeout(startGlobalWorldChatWatcher, 600);
    syncWcAdminButtons();
  });
  if (window.FireRecipeCloud) {
    setTimeout(startGlobalWorldChatWatcher, 900);
  }
})();

/* =========================================================
   V28 ENGINE: UNIFIED EXPLORE (COMMUNITY | WIKI),
   NATURAL NEURAL TTS VOICE PICKER, THEME RE-SYNC & A-Z LOCK
   ========================================================= */

window.__exploreSubTab = window.__exploreSubTab || "feed";

function syncExploreSubtabUI() {
  const inExplore = state.activeCategory === "Community";
  const catBarRow = document.querySelector(".category-bar-row");
  const subtabs = document.getElementById("explore-subtabs");
  const feedPanel = document.getElementById("explore-feed-panel");
  const toolbar = document.getElementById("community-toolbar");
  const wikiPanel = document.getElementById("explore-wiki-panel");
  const grid = document.getElementById("recipe-grid");
  const loadMore = document.getElementById("community-load-more-wrap");
  const empty = document.getElementById("empty-state");

  // Hide redundant #category-pills bar inside Explore!
  if (catBarRow) catBarRow.classList.toggle("hidden", inExplore);
  if (subtabs) subtabs.classList.toggle("hidden", !inExplore);
  if (!inExplore) {
    feedPanel?.classList.add("hidden");
    wikiPanel?.classList.add("hidden");
    grid?.classList.remove("hidden");
    return;
  }

  // Unified Explore: map any legacy "community" value to "feed"
  if (window.__exploreSubTab === "community") window.__exploreSubTab = "feed";
  const tab = window.__exploreSubTab === "wiki" ? "wiki" : "feed";
  const showFeed = tab === "feed";
  const showWiki = tab === "wiki";
  document.querySelectorAll("[data-explore-tab]").forEach((b) => {
    const act = b.dataset.exploreTab === tab;
    b.classList.toggle("active", act);
    b.setAttribute("aria-selected", String(act));
  });
  feedPanel?.classList.toggle("hidden", !showFeed);
  toolbar?.classList.add("hidden");
  grid?.classList.add("hidden");
  loadMore?.classList.add("hidden");
  empty?.classList.add("hidden");
  wikiPanel?.classList.toggle("hidden", !showWiki);

  if (showFeed && typeof syncFeedPanelUI === "function") {
    syncFeedPanelUI();
  }
  if (showWiki) {
    ensureWikiCatalogLoaded();
    renderWikiGrid();
  }
}

// Smart Natural Neural/Enhanced Voice Scoring (100% Free & Offline!)
function scoreVoiceQuality(v, targetLangPrefix) {
  const name = `${v.name || ""}`.toLowerCase();
  const lang = `${v.lang || ""}`.toLowerCase();
  if (!lang.startsWith(targetLangPrefix)) return -100;
  let score = 10;
  if (/natural|neural|enhanced|premium|siri/.test(name)) score += 60;
  if (/ava|zoe|allison|samantha|aria|jenny|guy|emma|linh|mai|google/.test(name)) score += 35;
  if (/compact|espeak|festival|rob/.test(name)) score -= 25;
  if (v.localService === false) score += 12; // cloud neural voices sound smoother
  return score;
}

function getPreferredNaturalVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const savedName = state.settings.ttsVoiceName || "auto";
  if (savedName !== "auto") {
    const exact = voices.find((v) => v.name === savedName);
    if (exact) return exact;
  }
  const targetPrefix = state.settings.lang === "vi" ? "vi" : "en";
  const ranked = [...voices]
    .map((v) => ({ v, s: scoreVoiceQuality(v, targetPrefix) }))
    .sort((a, b) => b.s - a.s);
  return ranked[0]?.s > 0 ? ranked[0].v : voices[0];
}

function populateTtsVoiceSelect() {
  const sel = document.getElementById("tts-voice-select");
  if (!sel || !("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices() || [];
  const cur = state.settings.ttsVoiceName || "auto";
  const targetPrefix = state.settings.lang === "vi" ? "vi" : "en";
  const matching = voices.filter((v) => (v.lang || "").toLowerCase().startsWith(targetPrefix));
  const list = matching.length ? matching : voices.slice(0, 20);
  sel.innerHTML =
    `<option value="auto">Auto (Best Natural)</option>` +
    list
      .sort((a, b) => scoreVoiceQuality(b, targetPrefix) - scoreVoiceQuality(a, targetPrefix))
      .map((v) => `<option value="${escapeHtml(v.name)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`)
      .join("");
  sel.value = list.some((v) => v.name === cur) ? cur : "auto";
}

function syncLibrarySelectAllLabel() {
  const btn = document.getElementById("library-select-all-btn");
  if (!btn) return;
  const allChecked = DEFAULT_LIBRARIES.every((id) => state.activeLibraries.has(id));
  btn.textContent = allChecked ? "None" : "All";
}

// Wire all v28 events
(function setupV28Events() {
  // Explore -> Community | Wiki sub-tabs
  document.getElementById("explore-subtabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-explore-tab]");
    if (!btn) return;
    window.__exploreSubTab = btn.dataset.exploreTab;
    syncExploreSubtabUI();
  });

  // Sync Library All / None label on individual changes
  document.getElementById("library-dropdown-menu")?.addEventListener("change", syncLibrarySelectAllLabel);
  setTimeout(syncLibrarySelectAllLabel, 120);

  // Voice picker & speed slider & Preview button
  if ("speechSynthesis" in window) {
    populateTtsVoiceSelect();
    window.speechSynthesis.addEventListener?.("voiceschanged", populateTtsVoiceSelect);
  }
  document.getElementById("tts-voice-select")?.addEventListener("change", (e) => {
    state.settings.ttsVoiceName = e.target.value;
    saveSettings();
  });
  const rateSlider = document.getElementById("tts-rate-slider");
  if (rateSlider) {
    rateSlider.value = Number(state.settings.ttsRate) || 0.94;
    rateSlider.addEventListener("input", (e) => {
      state.settings.ttsRate = Number(e.target.value) || 0.94;
      saveSettings();
    });
  }
  document.getElementById("test-voice-btn")?.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      showToast("Read-aloud voice isn't available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const msg =
      state.settings.lang === "vi"
        ? "Xin chào! Hãy làm nóng chảo gang và áp chảo thịt bò trong ba phút mỗi mặt."
        : "Hello chef! Preheat your cast-iron skillet, and sear the steak for three minutes per side.";
    const u = new SpeechSynthesisUtterance(msg);
    const v = getPreferredNaturalVoice();
    if (v) {
      u.voice = v;
      u.lang = v.lang || (state.settings.lang === "vi" ? "vi-VN" : "en-US");
    }
    u.rate = Number(state.settings.ttsRate) || 0.94;
    u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  });

  // Re-apply dynamic accent tint whenever Light / Dark / Auto theme flips!
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setTimeout(() => applyAccentColor(state.settings.accentColor || "#d45b30"), 30);
    });
  });

  // Keep A-Z scrub bar consistently visible whenever List layout is active
  const ensureConsistentAz = () => {
    if (state.viewMode === "list" && state.activeCategory !== "Community") {
      syncAzScrubBar();
    }
  };
  window.addEventListener("resize", ensureConsistentAz);
  window.addEventListener("scroll", ensureConsistentAz, { passive: true });
})();

/* =========================================================
   V29 ENGINE: UNITOOLS WORLD ATLAS (501 / 120+ NATIONS),
   VIETNAMESE<->ENGLISH WIKI SEARCH, FAST FOOD-STRICT PHOTOS
   & ON-DEVICE EN/VI "PASTE RECIPE TEXT" SMART PARSER
   ========================================================= */

// 1. Unitools World Atlas Loader (501 authentic national dishes from 120+ countries!)
const UNITOOLS_COUNTRY_MAP = {
  VN: "Vietnamese", KR: "Korean", JP: "Japanese", CN: "Chinese",
  FR: "French", TH: "Thai", MX: "Mexican", US: "American",
  IN: "Indian", IT: "Italian", ES: "Spanish", GB: "British",
  GR: "Greek", TR: "Turkish", DE: "German", RU: "Russian",
  PE: "Peruvian", GE: "Georgian", BR: "Brazilian", ID: "Indonesian",
  MY: "Malaysian", PH: "Filipino", SG: "Singaporean", TW: "Taiwanese",
  HK: "Cantonese", MA: "Moroccan", EG: "Egyptian", LB: "Lebanese",
  PT: "Portuguese", PL: "Polish", UA: "Ukrainian", SE: "Swedish",
  NO: "Norwegian", AR: "Argentine", CO: "Colombian", AU: "Australian"
};

let __unitoolsCache = null;
let __unitoolsPromise = null;
async function getUnitoolsRecipes() {
  if (__unitoolsCache) return __unitoolsCache;
  if (__unitoolsPromise) return __unitoolsPromise;
  __unitoolsPromise = fetch("https://raw.githubusercontent.com/farcrak/unitools-recipes/main/unitools-recipes-v1.json")
    .then((r) => r.json())
    .then((raw) => {
      const items = Array.isArray(raw) ? raw : Array.isArray(raw?.recipes) ? raw.recipes : [];
      const enText = (v) => (v && typeof v === "object" ? v.en || v.ru || "" : String(v || ""));
      __unitoolsCache = items
        .filter((d) => d && enText(d.name))
        .map((d) => {
          const area = UNITOOLS_COUNTRY_MAP[String(d.country || "").toUpperCase()] || String(d.country || "Global");
          const cat = String(d.category || "Dinner");
          const photoUrl = d.photo && typeof d.photo === "object" ? d.photo.url : d.photo;
          const thumb = photoUrl && /^https?:\/\//i.test(String(photoUrl)) ? String(photoUrl) : DEFAULT_COVER;
          return {
            source: "unitools",
            strMeal: enText(d.name).trim(),
            nativeName: String(d.nativeName || "").trim(),
            strArea: area,
            strCategory: cat.charAt(0).toUpperCase() + cat.slice(1),
            strTags: [area, cat, d.nativeName, ...(Array.isArray(d.diets) ? d.diets : [])].filter(Boolean).join(","),
            strMealThumb: thumb,
            rawUnitools: d
          };
        });
      return __unitoolsCache;
    })
    .catch(() => {
      __unitoolsPromise = null;
      return [];
    });
  return __unitoolsPromise;
}

// Unitools nutrition is now read directly inside getWikiCardMacros() above!

// 2. Vietnamese -> English Smart Culinary Search Expansion (Offline Dict + Free gtx!)
const VI_TO_EN_CULINARY = {
  "phở": "pho", "bún chả": "bun cha", "bánh mì": "banh mi", "bò": "beef",
  "thịt bò": "beef", "bít tết": "steak", "sườn": "ribs", "heo": "pork",
  "thịt heo": "pork", "thịt lợn": "pork", "gà": "chicken", "ức gà": "chicken breast",
  "cánh gà": "chicken wings", "đùi gà": "chicken thigh", "vịt": "duck",
  "cá": "fish", "cá hồi": "salmon", "cá ngừ": "tuna", "tôm": "shrimp",
  "mực": "squid", "cua": "crab", "hải sản": "seafood", "trứng": "egg",
  "đậu phụ": "tofu", "đậu hũ": "tofu", "cơm": "rice", "cơm chiên": "fried rice",
  "mì": "noodle", "mì ý": "pasta", "bún": "vermicelli", "miến": "noodle",
  "súp": "soup", "canh": "soup", "lẩu": "hotpot", "gỏi": "salad",
  "xào": "stir fry", "nướng": "grilled", "chiên": "fried", "hấp": "steamed",
  "kho": "braised", "hầm": "stew", "bánh": "cake", "bánh quy": "cookie",
  "bánh kếp": "pancake", "tráng miệng": "dessert", "nước uống": "drink",
  "trà": "tea", "cà phê": "coffee", "sinh tố": "smoothie", "rau": "vegetable",
  "cà chua": "tomato", "khoai tây": "potato", "nấm": "mushroom", "tỏi": "garlic",
  "hành": "onion", "ớt": "chili", "cay": "spicy", "chay": "vegetarian",
  "phô mai": "cheese", "bơ": "butter", "sữa": "milk", "mật ong": "honey",
  "chua ngọt": "sweet sour", "hàn quốc": "korean", "nhật bản": "japanese",
  "nhật": "japanese", "trung quốc": "chinese", "thái": "thai", "việt nam": "vietnamese",
  "việt": "vietnamese", "pháp": "french", "ý": "italian", "ấn độ": "indian",
  "mỹ": "american", "mexico": "mexican", "ăn sáng": "breakfast", "ăn trưa": "lunch",
  "ăn tối": "dinner", "nhanh": "quick", "cà tím": "eggplant", "bí ngòi": "zucchini"
};

const __viSearchTransCache = {};
function hasVietnameseChars(str) {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(String(str || ""));
}

function expandVietnameseQueryTerms(rawQ) {
  const low = String(rawQ || "").toLowerCase().trim();
  if (!low) return [];
  const terms = [low];
  if (__viSearchTransCache[low]) terms.push(__viSearchTransCache[low]);
  Object.keys(VI_TO_EN_CULINARY).forEach((viKey) => {
    if (low.includes(viKey)) terms.push(VI_TO_EN_CULINARY[viKey]);
  });
  return Array.from(new Set(terms));
}

async function maybeTranslateViSearchQuery(rawQ) {
  const low = String(rawQ || "").toLowerCase().trim();
  if (!low || !hasVietnameseChars(low) || __viSearchTransCache[low]) return;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=en&dt=t&q=${encodeURIComponent(low)}`;
    const r = await fetch(url);
    if (!r.ok) return;
    const data = await r.json();
    const out = Array.isArray(data?.[0]) ? data[0].map((s) => s[0] || "").join("").trim().toLowerCase() : "";
    if (out && out !== low) {
      __viSearchTransCache[low] = out;
      if (wikiState.query.toLowerCase().trim() === low) renderWikiGrid();
    }
  } catch (_) {}
}

// Upgrade fuzzyMatchWikiItem to match Vietnamese queries AND nativeName!
const __origFuzzyMatchV29 = fuzzyMatchWikiItem;
fuzzyMatchWikiItem = function (item, q) {
  if (!q) return true;
  if (__origFuzzyMatchV29(item, q)) return true;
  const hay = `${item.strMeal || ""} ${item.nativeName || ""} ${item.strArea || ""} ${item.strCategory || ""} ${item.strTags || ""} ${(item.rawRecipeDb?.ingredients || []).join(" ")}`.toLowerCase();
  const expanded = expandVietnameseQueryTerms(q);
  if (expanded.some((term) => term !== q.toLowerCase().trim() && hay.includes(term))) return true;
  if (hasVietnameseChars(q)) maybeTranslateViSearchQuery(q);
  return false;
};

// 3. Fast & Food-Strict Photo Resolver (3 concurrent workers + rejects chef portraits like Emeril!)
const PHOTO_REJECT_RE = /butcher|shop|store|market|supermarket|grocery|canned|tin\b|tins\b|packaging|package|box\b|label|brand|chef|emeril|portrait|person|people|face|selfie|author|host|tv|live|show|book|cover|logo|icon|flag|sign|menu|restaurant|building|truck|factory|map|chart|diagram|cut|svg|poster|armour|potted/i;

fetchBestWikiPhotoForDish = async function (title) {
  const cleanTitle = String(title || "").replace(/\([^)]*\)/g, "").trim();
  if (!cleanTitle) return "";
  const stopWords = new Set(["the", "and", "with", "for", "from", "original", "classic", "style", "homemade", "best", "easy", "quick", "dish", "food", "recipe", "bowl", "plate", "emeril", "essence", "chef"]);
  const kw = cleanTitle.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w));
  const checkCtrl = (ms) => {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  };

  // 1. Wikipedia REST summary (exact culinary topic only!)
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle.replace(/\s+/g, "_"))}`;
    const r = await fetch(url, { signal: checkCtrl(3500) });
    if (r.ok) {
      const d = await r.json();
      const desc = `${d?.description || ""} ${d?.extract || ""}`.toLowerCase();
      const src = d?.thumbnail?.source || "";
      const isFoodTopic = /dish|food|soup|stew|sauce|salad|seasoning|spice|cake|bread|pasta|noodle|curry|meat|chicken|beef|pork|seafood|dessert|cuisine|meal|snack|drink|cocktail/.test(desc);
      if (src && isFoodTopic && !PHOTO_REJECT_RE.test(src)) {
        return src.replace(/\/\d+px-/, "/500px-");
      }
    }
  } catch (_) {}

  // 2. Openverse food-strict query (rejects chef/person/portrait results!)
  try {
    const searchQ = (kw.length >= 2 ? `${kw.slice(0, 3).join(" ")}` : cleanTitle) + " recipe food";
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(searchQ)}&page_size=10&mature=false`;
    const r = await fetch(url, { signal: checkCtrl(4000) });
    if (r.ok) {
      const d = await r.json();
      for (const it of d.results || []) {
        const meta = `${it.title || ""} ${(it.tags || []).map((t) => t.name || t).join(" ")}`.toLowerCase();
        const thumb = it.thumbnail || it.url || "";
        const matchesKw = kw.length === 0 || kw.some((w) => meta.includes(w));
        if (thumb && /^https:\/\//i.test(thumb) && matchesKw && !PHOTO_REJECT_RE.test(meta)) {
          return thumb;
        }
      }
    }
  } catch (_) {}

  return "";
};

// Override photo queue worker to run 3 concurrent lookups (3x faster than v28!)
runWikiPhotoQueue = async function () {
  if (__wikiPhotoWorkerRunning) return;
  __wikiPhotoWorkerRunning = true;
  const worker = async () => {
    while (__wikiPhotoQueue.length > 0) {
      const title = __wikiPhotoQueue.shift();
      const key = String(title || "").toLowerCase().trim();
      if (!key || __wikiPhotoCache[key]) continue;
      __wikiPhotoInFlight.add(key);
      try {
        const found = await fetchBestWikiPhotoForDish(title);
        __wikiPhotoCache[key] = found || "NONE";
        saveWikiPhotoCache();
        if (found) {
          document.querySelectorAll("img[data-wiki-photo-needed]").forEach((el) => {
            if (el.dataset.wikiPhotoNeeded.toLowerCase().trim() === key) {
              el.src = found;
              el.removeAttribute("data-wiki-photo-needed");
            }
          });
        }
      } finally {
        __wikiPhotoInFlight.delete(key);
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  __wikiPhotoWorkerRunning = false;
};

/* =========================================================
   V30 ENGINE: FRIENDS DIRECTORY & 24H PRIVATE FRIENDCHAT,
   CHAT IMAGE COMPRESS + LIGHTBOX, CLEAR ALL, QUIET ADMIN
   CHATS TAB, PUBLIC PROFILES & INTERACTIVE CHAPTER TOUR
   ========================================================= */

window.__wcPendingPhoto = "";
window.__fcPendingPhoto = "";
const __socialState = {
  chatMode: "world", // "world" | "friends"
  profiles: [],
  relationships: new Map(), // otherUid -> { id, fromUid, toUid, otherUid, status }
  selectedProfile: null,
  activePeer: null,
  fcUnsub: null,
  loadedProfilesOnce: false,
  backfilledOnce: false
};

// Space-, case-, and Vietnamese-diacritic-insensitive search matcher!
function normalizeChefQuery(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, "");
}

function isChefOnline(lastActiveAtMs) {
  return Boolean(lastActiveAtMs && Date.now() - lastActiveAtMs < 3 * 60 * 1000);
}

function formatPresenceLabel(lastActiveAtMs) {
  if (isChefOnline(lastActiveAtMs)) return "Online";
  if (!lastActiveAtMs) return "Offline";
  const mins = Math.max(1, Math.floor((Date.now() - lastActiveAtMs) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function getChefRel(uid) {
  return __socialState.relationships.get(uid) || null;
}

function isAcceptedFriend(uid) {
  return getChefRel(uid)?.status === "accepted";
}

function updateFriendsPendingBadge() {
  const badge = document.getElementById("friends-pending-badge");
  if (!badge) return;
  const myUid = authState.user?.uid || "";
  let incoming = 0;
  __socialState.relationships.forEach((rel) => {
    if (rel.status === "pending" && rel.toUid === myUid) incoming += 1;
  });
  if (incoming > 0) {
    badge.textContent = String(incoming);
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

function compressChatImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Please pick an image file."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxW = 640;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#181412";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        if (dataUrl.length > 110000) dataUrl = canvas.toDataURL("image/jpeg", 0.55);
        if (dataUrl.length > 170000) dataUrl = canvas.toDataURL("image/jpeg", 0.4);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function clearChatPhotoPreview(prefix) {
  if (prefix === "wc") window.__wcPendingPhoto = "";
  else window.__fcPendingPhoto = "";
  document.getElementById(`${prefix}-photo-preview-bar`)?.classList.add("hidden");
  const imgEl = document.getElementById(`${prefix}-photo-preview-img`);
  if (imgEl) imgEl.src = "";
}

function setChatPhotoPreview(prefix, dataUrl) {
  if (prefix === "wc") window.__wcPendingPhoto = dataUrl;
  else window.__fcPendingPhoto = dataUrl;
  const imgEl = document.getElementById(`${prefix}-photo-preview-img`);
  if (imgEl) imgEl.src = dataUrl;
  document.getElementById(`${prefix}-photo-preview-bar`)?.classList.remove("hidden");
}

function openChatLightbox(src) {
  const modal = document.getElementById("chat-image-lightbox");
  const img = document.getElementById("chat-lightbox-img");
  if (!modal || !img || !src) return;
  img.src = src;
  modal.classList.remove("hidden");
}

function closeChatLightbox() {
  document.getElementById("chat-image-lightbox")?.classList.add("hidden");
}

function setChatPopoverMode(mode) {
  __socialState.chatMode = mode === "friends" ? "friends" : "world";
  document.getElementById("chat-tab-world")?.classList.toggle("active", __socialState.chatMode === "world");
  document.getElementById("chat-tab-world")?.setAttribute("aria-selected", String(__socialState.chatMode === "world"));
  document.getElementById("chat-tab-friends")?.classList.toggle("active", __socialState.chatMode === "friends");
  document.getElementById("chat-tab-friends")?.setAttribute("aria-selected", String(__socialState.chatMode === "friends"));
  if (!syncChatGuestState()) return;
  if (__socialState.chatMode === "friends") {
    loadFriendsDirectory();
  }
}

function renderAvatarSmall(name, photoURL, cls = "wc-avatar", lastActiveAtMs = 0, showPresence = false) {
  const init = (name || "C").slice(0, 2).toUpperCase();
  const inner = photoURL
    ? `<img class="${cls}" src="${escapeHtml(photoURL)}" alt="" />`
    : `<span class="${cls}">${escapeHtml(init)}</span>`;
  if (!showPresence) return inner;
  const online = isChefOnline(lastActiveAtMs);
  return `<span class="chef-avatar-wrap">${inner}<span class="presence-dot ${online ? "is-online" : ""}" title="${online ? "Online" : "Offline"}"></span></span>`;
}

async function loadFriendsDirectory() {
  if (!authState.user?.uid || !isUserApproved()) return;
  const errEl = document.getElementById("friends-error-note");
  if (errEl) { errEl.classList.add("hidden"); errEl.textContent = ""; }
  const errors = [];
  if (authState.isAdmin && !__socialState.backfilledOnce && window.FireRecipeCloud?.backfillPublicProfilesFromUsers) {
    __socialState.backfilledOnce = true;
    await window.FireRecipeCloud.backfillPublicProfilesFromUsers().catch(() => {});
  }
  const [profRes, relRes] = await Promise.allSettled([
    window.FireRecipeCloud.fetchPublicProfiles(),
    window.FireRecipeCloud.fetchFriendRelationships(authState.user.uid)
  ]);
  if (profRes.status === "fulfilled") {
    __socialState.profiles = profRes.value || [];
    __socialState.loadedProfilesOnce = true;
  } else {
    console.warn("[FireRecipe Friends] publicProfiles failed:", profRes.reason);
    errors.push(
      /permission/i.test(String(profRes.reason?.message || profRes.reason?.code || ""))
        ? "Chef list blocked by Firestore rules — publish latest firestore.rules in Firebase Console."
        : "Could not load chef list."
    );
  }
  if (relRes.status === "fulfilled") {
    __socialState.relationships = new Map();
    (relRes.value || []).forEach((r) => {
      if (r.otherUid) __socialState.relationships.set(r.otherUid, r);
    });
    updateFriendsPendingBadge();
  } else {
    console.warn("[FireRecipe Friends] friendRequests failed:", relRes.reason);
    errors.push(
      /permission/i.test(String(relRes.reason?.message || relRes.reason?.code || ""))
        ? "Friend requests blocked by Firestore rules — publish latest firestore.rules in Firebase Console."
        : "Could not load friend requests."
    );
  }
  if (errEl && errors.length) {
    errEl.textContent = errors.join(" ");
    errEl.classList.remove("hidden");
  }
  renderFriendsDirectory();
}

function renderFriendsDirectory() {
  const rawQ = document.getElementById("friends-search-input")?.value || "";
  const normQ = normalizeChefQuery(rawQ);
  const myUid = authState.user?.uid || "";
  const friendsEl = document.getElementById("friends-list");
  const allEl = document.getElementById("all-chefs-list");
  const profileCard = document.getElementById("friend-profile-card");
  if (!friendsEl || !allEl) return;

  if (profileCard) {
    const p = __socialState.selectedProfile;
    if (p && p.uid) {
      const isMe = myUid && p.uid === myUid;
      const rel = getChefRel(p.uid);
      const isIncoming = rel?.status === "pending" && rel.toUid === myUid;
      const isOutgoing = rel?.status === "pending" && rel.fromUid === myUid;
      const isAccepted = rel?.status === "accepted";
      const fresh = __socialState.profiles.find((x) => x.uid === p.uid) || p;
      const pres = formatPresenceLabel(fresh.lastActiveAtMs);
      let actionHtml = "";
      if (!isMe) {
        if (isIncoming) {
          actionHtml = `<button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-fp-accept="${escapeHtml(p.uid)}">Accept</button><button type="button" class="glass-btn glass-btn-sm" data-fp-reject="${escapeHtml(p.uid)}">Reject</button>`;
        } else if (isOutgoing) {
          actionHtml = `<span class="friend-status-pill is-pending">Pending</span><button type="button" class="glass-btn glass-btn-sm" data-fp-remove="${escapeHtml(p.uid)}">Cancel</button>`;
        } else if (isAccepted) {
          actionHtml = `<button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-fp-message="${escapeHtml(p.uid)}">Chat</button><button type="button" class="glass-btn glass-btn-sm" data-fp-remove="${escapeHtml(p.uid)}">Unfriend</button>`;
        } else {
          actionHtml = `<button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-fp-add="${escapeHtml(p.uid)}">+ Add</button>`;
        }
      }
      const favDishHtml = fresh.favoriteDish?.title
        ? `<button type="button" class="fp-fav-dish-btn" data-open-fav-title="${escapeHtml(fresh.favoriteDish.title)}" data-open-fav-id="${escapeHtml(fresh.favoriteDish.recipeId || "")}">
            ${fresh.favoriteDish.photo ? `<img src="${escapeHtml(fresh.favoriteDish.photo)}" alt="" onerror="this.style.display='none'" />` : ""}
            <span>Favorite: <strong>${escapeHtml(trDish(fresh.favoriteDish.title))}</strong> →</span>
          </button>`
        : "";
      profileCard.classList.remove("hidden");
      profileCard.innerHTML = `
        <div class="fp-card-top">
          ${renderAvatarSmall(fresh.displayName, fresh.photoURL, "fp-avatar", fresh.lastActiveAtMs, true)}
          <div class="fp-info">
            <strong>${escapeHtml(fresh.displayName || "Chef")} ${fresh.moodEmoji ? `<span>${escapeHtml(fresh.moodEmoji)}</span>` : ""}</strong>
            ${fresh.slogan ? `<p class="fp-slogan">"${escapeHtml(fresh.slogan)}"</p>` : ""}
            <small style="display:block;color:var(--text-muted)">${isMe ? "You • Online" : pres}</small>
          </div>
          <div class="setting-inline-actions">
            ${actionHtml}
            <button type="button" class="glass-btn glass-btn-sm" data-fp-close="1">×</button>
          </div>
        </div>
        ${favDishHtml}
      `;
    } else {
      profileCard.classList.add("hidden");
      profileCard.innerHTML = "";
    }
  }

  const matches = (p) => !normQ || normalizeChefQuery(p.displayName).includes(normQ);
  const everyone = __socialState.profiles.filter((p) => (!myUid || p.uid !== myUid) && matches(p));
  // Everyone with ANY relationship (pending sent, incoming request, accepted, rejected) shows in Your Friends with status!
  const inFriendsSection = everyone.filter((p) => __socialState.relationships.has(p.uid));
  const inAllSection = everyone.filter((p) => !__socialState.relationships.has(p.uid));

  friendsEl.innerHTML = inFriendsSection.length
    ? inFriendsSection
        .map((p) => {
          const rel = getChefRel(p.uid);
          const isIncoming = rel?.status === "pending" && rel.toUid === myUid;
          const isOutgoing = rel?.status === "pending" && rel.fromUid === myUid;
          const isAccepted = rel?.status === "accepted";
          const pres = formatPresenceLabel(p.lastActiveAtMs);
          let pill = `<span class="friend-status-pill is-pending">Pending</span>`;
          let btns = `<button type="button" class="glass-btn glass-btn-sm" data-fp-remove="${escapeHtml(p.uid)}">Cancel</button>`;
          if (isIncoming) {
            pill = `<span class="friend-status-pill is-incoming">Request</span>`;
            btns = `<button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-fp-accept="${escapeHtml(p.uid)}">Accept</button><button type="button" class="glass-btn glass-btn-sm" data-fp-reject="${escapeHtml(p.uid)}">Reject</button>`;
          } else if (isAccepted) {
            pill = `<span class="friend-status-pill is-accepted">Friend</span>`;
            btns = `<button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-fp-message="${escapeHtml(p.uid)}">Chat</button><button type="button" class="glass-btn glass-btn-sm" data-fp-remove="${escapeHtml(p.uid)}">Unfriend</button>`;
          } else if (rel?.status === "rejected") {
            pill = `<span class="friend-status-pill is-rejected">Declined</span>`;
            btns = `<button type="button" class="glass-btn glass-btn-sm" data-fp-remove="${escapeHtml(p.uid)}">Remove</button>`;
          }
          const unreadForPeer = typeof getUnreadCountForPeer === "function" ? getUnreadCountForPeer(p.uid) : 0;
          return `
            <div class="friend-row friend-row-clickable" data-fp-open-card="${escapeHtml(p.uid)}">
              ${renderAvatarSmall(p.displayName, p.photoURL, "wc-avatar", p.lastActiveAtMs, true)}
              <div class="friend-row-info">
                <span class="friend-row-name">${escapeHtml(p.displayName)} ${p.moodEmoji ? escapeHtml(p.moodEmoji) : ""} ${unreadForPeer > 0 ? `<span class="friend-unread-pill">${unreadForPeer}</span>` : ""}</span>
                <span class="friend-row-sub">${pill}<span>${escapeHtml(pres)}</span></span>
              </div>
              <div class="friend-row-actions">${btns}</div>
            </div>`;
        })
        .join("")
    : `<div class="admin-empty-note">${rawQ ? "No matching friends." : "No friends or requests yet. Add a chef below!"}</div>`;

  allEl.innerHTML = inAllSection.length
    ? inAllSection
        .map((p) => {
          const pres = formatPresenceLabel(p.lastActiveAtMs);
          return `
            <div class="friend-row friend-row-clickable" data-fp-open-card="${escapeHtml(p.uid)}">
              ${renderAvatarSmall(p.displayName, p.photoURL, "wc-avatar", p.lastActiveAtMs, true)}
              <div class="friend-row-info">
                <span class="friend-row-name">${escapeHtml(p.displayName)} ${p.moodEmoji ? escapeHtml(p.moodEmoji) : ""}</span>
                <span class="friend-row-sub">${escapeHtml(pres)}</span>
              </div>
              <div class="friend-row-actions">
                <button type="button" class="glass-btn glass-btn-sm glass-btn-accent" data-fp-add="${escapeHtml(p.uid)}">+ Add</button>
              </div>
            </div>`;
        })
        .join("")
    : `<div class="admin-empty-note">${rawQ ? `No chefs matching "${escapeHtml(rawQ)}".` : "No other chefs registered yet."}</div>`;
}

function openChefProfileInFriends(uid, name, photoURL) {
  if (!uid) return;
  const known = __socialState.profiles.find((p) => p.uid === uid);
  __socialState.selectedProfile = known || { uid, displayName: name || "Chef", photoURL: photoURL || "" };
  closeRecipeModal({ restoreFocus: false });
  openWorldChatPopover();
  setChatPopoverMode("friends");
  document.getElementById("friends-directory-view")?.classList.remove("hidden");
  document.getElementById("friendchat-thread-view")?.classList.add("hidden");
  renderFriendsDirectory();
}

function renderFriendChatMessages(msgs) {
  const box = document.getElementById("friendchat-messages");
  if (!box) return;
  if (!msgs.length) {
    box.innerHTML = `<div class="admin-empty-note">No messages in the last 24 hours. Start a private chat!</div>`;
    return;
  }
  const myUid = authState.user?.uid || "";
  box.innerHTML = msgs
    .map((m) => {
      const isMine = myUid && m.uid === myUid;
      const canDel = isMine || authState.isAdmin;
      const imgHtml = m.imageDataUrl
        ? `<img class="wc-msg-image" src="${escapeHtml(m.imageDataUrl)}" data-lightbox-src="${escapeHtml(m.imageDataUrl)}" alt="Chat photo" loading="lazy" />`
        : "";
      return `
        <div class="wc-msg ${isMine ? "is-mine" : ""}">
          ${renderAvatarSmall(m.authorName, m.authorPhotoURL)}
          <div class="wc-body">
            <div class="wc-line">
              <strong style="font-size:0.78rem">${escapeHtml(m.authorName)}</strong>
              ${m.text ? `<span class="wc-line-text">${escapeHtml(m.text)}</span>` : ""}
              <span class="wc-line-meta">
                <small>${escapeHtml(formatRelativeTimeShort(m.createdAtMs))}</small>
                ${canDel ? `<button type="button" class="wc-del-icon-btn" data-fc-del="${escapeHtml(m.id)}" data-fc-chat="${escapeHtml(m.chatId)}" title="Delete message">×</button>` : ""}
              </span>
            </div>
            ${imgHtml}
          </div>
        </div>
      `;
    })
    .join("");
  box.scrollTop = box.scrollHeight;
}

function openFriendThread(peer) {
  if (!authState.user) {
    openAuthModal();
    showToast("Sign in to chat privately.");
    return;
  }
  if (!peer?.uid) return;
  if (!isAcceptedFriend(peer.uid)) {
    showToast("Send a friend request first — private chat unlocks once accepted!");
    return;
  }
  __socialState.activePeer = peer;
  document.getElementById("friends-directory-view")?.classList.add("hidden");
  document.getElementById("friendchat-thread-view")?.classList.remove("hidden");
  const head = document.getElementById("fc-thread-peer");
  if (head) head.innerHTML = `${renderAvatarSmall(peer.displayName, peer.photoURL, "wc-avatar", peer.lastActiveAtMs, true)} <span>${escapeHtml(peer.displayName || "Chef")}</span>`;
  const toggleBtn = document.getElementById("fc-toggle-friend-btn");
  if (toggleBtn) toggleBtn.textContent = "Unfriend";
  if (__socialState.fcUnsub) __socialState.fcUnsub();
  __socialState.fcUnsub = window.FireRecipeCloud.subscribeFriendChat(
    authState.user.uid,
    peer.uid,
    (msgs) => renderFriendChatMessages(msgs),
    (err) => {
      const box = document.getElementById("friendchat-messages");
      if (box) box.innerHTML = `<div class="admin-empty-note">${escapeHtml(err || "Private chat unavailable.")}</div>`;
    }
  );
}

// Quiet Admin Studio -> Worldchat | Private Chats Moderation & Storage Cleanup (v37)
let __adminChatTab = "world";

function resolveChatParticipantNames(thread) {
  const profiles = __socialState?.profiles || [];
  const names = [];
  (thread.participants || []).forEach((uid) => {
    const p = profiles.find((x) => x.uid === uid);
    if (p?.displayName) names.push(p.displayName);
  });
  if (names.length < 2) {
    (thread.messages || []).forEach((m) => {
      if (m.authorName && !names.includes(m.authorName)) names.push(m.authorName);
    });
  }
  if (names.length >= 2) return `${names[0]} + ${names[1]} Chat`;
  if (names.length === 1) return `${names[0]} Chat`;
  return `${String(thread.chatId || "").slice(0, 14)}… Chat`;
}

async function loadAdminChats() {
  const worldList = document.getElementById("admin-worldchat-list");
  const privList = document.getElementById("admin-chats-list");
  if (!authState.isAdmin) return;

  // Toggle visible tab
  worldList?.classList.toggle("hidden", __adminChatTab !== "world");
  privList?.classList.toggle("hidden", __adminChatTab !== "private");
  document.querySelectorAll("[data-admin-chat-tab]").forEach((btn) => {
    const act = btn.dataset.adminChatTab === __adminChatTab;
    btn.classList.toggle("active", act);
    btn.setAttribute("aria-selected", String(act));
  });

  if (__adminChatTab === "world" && worldList) {
    worldList.innerHTML = `<div class="admin-empty-note">Loading Worldchat messages...</div>`;
    try {
      const msgs = await window.FireRecipeCloud.fetchWorldChatForAdmin();
      if (!msgs.length) {
        worldList.innerHTML = `<div class="admin-empty-note">No Worldchat messages right now.</div>`;
        return;
      }
      worldList.innerHTML = msgs
        .map(
          (m) => `
        <div class="admin-wc-msg-card">
          <div class="admin-wc-msg-body">
            <strong>${escapeHtml(m.authorName || "Chef")}</strong>
            <span>${escapeHtml(m.text || (m.imageDataUrl ? "[Photo]" : ""))}</span>
            <small>${m.createdAtMs ? escapeHtml(formatRelativeTimeShort(m.createdAtMs)) : ""}</small>
          </div>
          <button type="button" class="feed-del-btn" data-admin-del-wc-msg="${escapeHtml(m.id)}">${ICONS.trash}<span>Delete</span></button>
        </div>`
        )
        .join("");
    } catch (err) {
      worldList.innerHTML = `<div class="admin-empty-note">${escapeHtml(err?.message || "Could not load Worldchat.")}</div>`;
    }
    return;
  }

  if (!privList) return;
  privList.innerHTML = `<div class="admin-empty-note">Loading private chat threads...</div>`;
  try {
    const threads = await window.FireRecipeCloud.fetchAllFriendChatsForAdmin();
    if (!threads.length) {
      privList.innerHTML = `<div class="admin-empty-note">No active private chat threads right now.</div>`;
      return;
    }
    privList.innerHTML = threads
      .map((t) => {
        const title = resolveChatParticipantNames(t);
        return `
      <div class="admin-chat-thread-card">
        <div class="admin-chat-thread-head">
          <div class="admin-chat-thread-title">
            <strong>${escapeHtml(title)}</strong>
            <small>${t.messages.length} msg${t.messages.length === 1 ? "" : "s"}${t.lastAtMs ? ` • ${escapeHtml(formatRelativeTimeShort(t.lastAtMs))}` : ""}</small>
          </div>
          <button type="button" class="feed-del-btn" data-admin-del-whole-chat="${escapeHtml(t.chatId)}" data-chat-title="${escapeHtml(title)}">${ICONS.trash}<span>Delete Chat</span></button>
        </div>
        ${t.messages
          .slice(0, 8)
          .map(
            (m) => `
          <div class="admin-chat-msg-row">
            <strong>${escapeHtml(m.authorName || "Chef")}:</strong>
            <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(m.text || (m.imageDataUrl ? "[Photo]" : ""))}</span>
            <button type="button" class="wc-del-icon-btn" data-admin-del-fc-msg="${escapeHtml(m.id)}" data-admin-del-fc-chat="${escapeHtml(t.chatId)}" title="Delete message">×</button>
          </div>`
          )
          .join("")}
      </div>`;
      })
      .join("");
  } catch (err) {
    privList.innerHTML = `<div class="admin-empty-note">${escapeHtml(err?.message || "Could not load chat threads.")}</div>`;
  }
}

// Sync publicProfiles + online presence heartbeat whenever user signs in / is approved
const __origUpdateAccountUIV30 = updateAccountUI;
let __presenceIntervalId = null;
updateAccountUI = function () {
  __origUpdateAccountUIV30();
  syncChatGuestState();
  if (authState.user?.uid && window.FireRecipeCloud?.touchPublicPresence && isUserApproved()) {
    window.FireRecipeCloud.touchPublicPresence(authState.user);
    startGlobalWorldChatWatcher();
    if (!__presenceIntervalId) {
      __presenceIntervalId = setInterval(() => {
        if (document.visibilityState === "visible" && authState.user?.uid && isUserApproved()) {
          window.FireRecipeCloud.touchPublicPresence(authState.user);
        }
      }, 90000);
    }
  } else if (__presenceIntervalId) {
    clearInterval(__presenceIntervalId);
    __presenceIntervalId = null;
  }
};

// Detailed Interactive Click-Through Chapter Tour (~16 steps!)
const V30_CHAPTER_TOUR = [
  { title: "Welcome & Language", body: "Choose English or Tiếng Việt below! Switching updates the app name & translates recipes automatically.", desktopSelector: "#settings-btn", mobileSelector: "#settings-btn", radius: 18, showLangPicker: true },
  { title: "Your Cookbook Tabs", body: "Switch smoothly between Dishes and Favorites anytime using the sliding orange pill.", desktopSelector: "#desktop-sliding-nav", mobileSelector: "#mobile-glass-dock", radius: 26 },
  { title: "Tap View to Organize", body: "Tap the View button to open layouts (Gallery, Compact, List), Sort A–Z, and duplicate cleanup.", desktopSelector: "#view-dropdown-btn", mobileSelector: "#view-dropdown-btn", radius: 16, advanceOnClick: true, openAction: () => { if (typeof openViewDropdown === "function") openViewDropdown(); else document.getElementById("view-dropdown-menu")?.classList.remove("hidden"); } },
  { title: "Inside View Menu", body: "Pick Gallery for rich cards, Compact for more dishes, or List for the lean A–Z scrub bar. You can also clean duplicates here!", desktopSelector: "#view-dropdown-menu", mobileSelector: "#view-dropdown-menu", radius: 18, ensureOpen: () => { if (typeof openViewDropdown === "function") openViewDropdown(); else document.getElementById("view-dropdown-menu")?.classList.remove("hidden"); }, leaveAction: () => closeViewDropdown() },
  { title: "Scale Servings Live", body: "Tap − or + on any dish card to recalculate metric ingredients (g, kg, ml, L) instantly.", desktopSelector: ".card-servings-stepper", mobileSelector: ".card-servings-stepper", radius: 16, ensureOpen: () => { if (state.viewMode === "list") { state.viewMode = "gallery"; if (typeof updateViewModeUI === "function") updateViewModeUI(); renderRecipeGrid(); } } },
  { title: "Tap Explore", body: "Tap Explore to discover Community recipes from chefs and browse the 3,200+ dish Wiki!", desktopSelector: '[data-nav-tab="Community"]', mobileSelector: '[data-dock="community"]', radius: 18, advanceOnClick: true, openAction: () => { state.activeCategory = "Community"; renderCategories(); renderRecipeGrid(); } },
  { title: "Community & Wiki Switcher", body: "Switch between Community (shared dishes — tap author avatars to add friends!) and Wiki (8 global libraries).", desktopSelector: "#explore-subtabs", mobileSelector: "#explore-subtabs", radius: 18, openAction: () => { window.__exploreSubTab = "wiki"; if (typeof syncExploreSubtabUI === "function") syncExploreSubtabUI(); ensureWikiCatalogLoaded(); renderWikiGrid(); } },
  { title: "Search Wiki in EN or VI", body: "Search any dish, ingredient, or country in English or Vietnamese (try 'gà' or 'steak'), filter by library, and tap + Add!", desktopSelector: "#wiki-search-input", mobileSelector: "#wiki-search-input", radius: 16, leaveAction: () => { state.activeCategory = "All"; renderCategories(); renderRecipeGrid(); } },
  { title: "Smart Global Search", body: "Search checks Saved dishes first, then Community and all 8 Global Libraries with one-tap + Add.", desktopSelector: "#menubar-search-wrap", mobileSelector: '[data-dock="search"]', radius: 18 },
  { title: "Tap + New to Create", body: "Tap + New to add your own dish, auto-calculate nutrition, or pick from 3,200+ dishes.", desktopSelector: "#add-recipe-btn", mobileSelector: '[data-dock="add"]', radius: 18, advanceOnClick: true, openAction: () => openEditorModal(null) },
  { title: "Inside Recipe Editor", body: "Use Open Wiki to jump to global dishes, search online photos, type metric ingredients, and get smart chef tips.", desktopSelector: "#editor-open-wiki-btn", mobileSelector: "#editor-open-wiki-btn", radius: 16, leaveAction: () => closeEditorModal({ restoreFocus: false }) },
  { title: "Cook Assistant Pill", body: "Tap Cook anytime to resume active dishes, step checklists, and background timers (even after refresh!). Enable alerts below.", desktopSelector: "#floating-cook-btn", mobileSelector: "#floating-cook-btn", radius: 22, showAlertsPrompt: true },
  { title: "Tap Chat & Friends", body: "Tap Chat to open compact Worldchat, send compressed photos, or switch to Friends for 24h private chat!", desktopSelector: "#floating-chat-btn", mobileSelector: "#floating-chat-btn", radius: 22, advanceOnClick: true, openAction: () => openWorldChatPopover() },
  { title: "World & Friends Tabs", body: "Click any chef's avatar or name in Worldchat or Community to view their profile, add them as a friend, or chat privately!", desktopSelector: ".chat-mode-tabs", mobileSelector: ".chat-mode-tabs", radius: 18, leaveAction: () => closeWorldChatPopover() },
  { title: "Cozy Radio & YouTube", body: "Tap the Radio pill for ad-free kitchen stations, volume control, and built-in YouTube search.", desktopSelector: "#radio-mini-btn", mobileSelector: "#radio-mini-btn", radius: 22 },
  { title: "Tap Account & Settings", body: "Open Settings to change theme colors, upload your selfie avatar, pick a natural Read-Aloud voice, or replay this tour.", desktopSelector: "#settings-btn", mobileSelector: "#settings-btn", radius: 18, advanceOnClick: true, openAction: () => openSettingsModal() },
  { title: "Customize Everything!", body: "Pick a color accent, switch languages, test 5 loud timer chimes, export PDF/JSON backups, or tap Replay Quick Tour anytime.", desktopSelector: "#settings-modal .modal-card", mobileSelector: "#settings-modal .modal-card", radius: 22, leaveAction: () => closeSettingsModal({ restoreFocus: false }) }
];

// Upgrade Walkthrough Engine to support interactive click-through + action hint + Next fallback
let __wtBoundClickEl = null;
let __wtBoundClickHandler = null;
function detachWtClick() {
  if (__wtBoundClickEl && __wtBoundClickHandler) {
    __wtBoundClickEl.removeEventListener("click", __wtBoundClickHandler, true);
  }
  __wtBoundClickEl = null;
  __wtBoundClickHandler = null;
}

getResolvedTourSteps = function () {
  const isMobile = window.innerWidth <= 680;
  return V30_CHAPTER_TOUR.map((step) => {
    const primarySel = isMobile ? step.mobileSelector : step.desktopSelector;
    const fallbackSel = isMobile ? step.desktopSelector : step.mobileSelector;
    const el =
      (primarySel && document.querySelector(primarySel)) ||
      (fallbackSel && document.querySelector(fallbackSel));
    return { ...step, targetEl: el || document.body };
  });
};

const __origRenderWalkthroughStepV30 = renderWalkthroughStep;
renderWalkthroughStep = function () {
  detachWtClick();
  const step = walkthroughState.steps[walkthroughState.index];
  if (!step) { closeWalkthrough({ markDone: true }); return; }
  if (step.ensureOpen) {
    try { step.ensureOpen(); } catch (_) {}
  }
  // Re-resolve selector in case previous step / ensureOpen opened a new modal/panel!
  const isMobile = window.innerWidth <= 680;
  const sel = isMobile ? step.mobileSelector : step.desktopSelector;
  const fb = isMobile ? step.desktopSelector : step.mobileSelector;
  step.targetEl = document.querySelector(sel) || document.querySelector(fb) || document.body;

  __origRenderWalkthroughStepV30();
  setTimeout(() => {
    if (walkthroughState.active && walkthroughState.steps[walkthroughState.index] === step) {
      step.targetEl = document.querySelector(sel) || document.querySelector(fb) || document.body;
      positionWalkthroughCard(step);
    }
  }, 150);

  const spotlight = document.getElementById("walkthrough-spotlight");
  if (spotlight) spotlight.classList.toggle("is-interactive-pulse", Boolean(step.advanceOnClick));

  // Add/update crisp click-hint badge inside walkthrough card
  const titleEl = document.getElementById("walkthrough-title");
  let hintEl = document.getElementById("walkthrough-action-hint");
  if (!hintEl && titleEl?.parentNode) {
    hintEl = document.createElement("div");
    hintEl.id = "walkthrough-action-hint";
    hintEl.className = "walkthrough-action-hint";
    titleEl.parentNode.insertBefore(hintEl, titleEl);
  }
  if (hintEl) {
    hintEl.classList.toggle("hidden", !step.advanceOnClick);
    hintEl.textContent = "Tap the highlighted button (or Next →)";
  }

  if (step.advanceOnClick && step.targetEl && step.targetEl !== document.body) {
    __wtBoundClickEl = step.targetEl;
    __wtBoundClickHandler = () => {
      detachWtClick();
      setTimeout(() => {
        if (!walkthroughState.active) return;
        if (walkthroughState.index < walkthroughState.steps.length - 1) {
          walkthroughState.index += 1;
          renderWalkthroughStep();
        }
      }, 220);
    };
    step.targetEl.addEventListener("click", __wtBoundClickHandler, true);
  }
};

// Override Next/Back/Close to run openAction/leaveAction smoothly
document.getElementById("walkthrough-next-btn")?.addEventListener(
  "click",
  (e) => {
    if (!walkthroughState.active) return;
    const step = walkthroughState.steps[walkthroughState.index];
    if (step?.openAction) { try { step.openAction(); } catch (_) {} }
    if (step?.leaveAction) { try { step.leaveAction(); } catch (_) {} }
    detachWtClick();
  },
  true
);
document.getElementById("walkthrough-skip-btn")?.addEventListener("click", () => {
  detachWtClick();
  closeViewDropdown();
  closeWorldChatPopover();
});

// Wire all V30 Social, Photo, Clear All & Admin Chats Events
(function setupV30Events() {
  // World | Friends switcher
  document.querySelectorAll("[data-chat-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setChatPopoverMode(btn.dataset.chatMode));
  });

  // Admin Clear All (deletes ALL current Worldchat + Friendchat messages & photos)
  document.getElementById("wc-admin-clear-all-btn")?.addEventListener("click", async () => {
    if (!confirm("Delete ALL current Worldchat & private Friendchat messages and photos?")) return;
    try {
      const res = await window.FireRecipeCloud.purgeWorldChat({ onlyExpired: false });
      showToast(`Cleared ${res.deleted} chat message${res.deleted === 1 ? "" : "s"} & photos.`);
    } catch (err) {
      showToast(err?.message || "Could not clear all chats.");
    }
  });

  // Camera / Gallery photo pickers for BOTH Worldchat ("wc") & Friendchat ("fc")
  ["wc", "fc"].forEach((prefix) => {
    const btn = document.getElementById(`${prefix}-photo-btn`);
    const menu = document.getElementById(`${prefix}-photo-menu`);
    const camInp = document.getElementById(`${prefix}-camera-input`);
    const galInp = document.getElementById(`${prefix}-gallery-input`);
    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      menu?.classList.toggle("hidden");
    });
    document.getElementById(`${prefix}-take-photo-btn`)?.addEventListener("click", () => {
      menu?.classList.add("hidden");
      camInp?.click();
    });
    document.getElementById(`${prefix}-choose-photo-btn`)?.addEventListener("click", () => {
      menu?.classList.add("hidden");
      galInp?.click();
    });
    document.getElementById(`${prefix}-photo-remove-btn`)?.addEventListener("click", () => clearChatPhotoPreview(prefix));
    const handleFile = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const compressed = await compressChatImage(file);
        setChatPhotoPreview(prefix, compressed);
      } catch (err) {
        showToast(err.message || "Could not attach photo.");
      } finally {
        e.target.value = "";
      }
    };
    camInp?.addEventListener("change", handleFile);
    galInp?.addEventListener("change", handleFile);
  });

  // Close photo menus on outside click
  document.addEventListener("click", () => {
    document.getElementById("wc-photo-menu")?.classList.add("hidden");
    document.getElementById("fc-photo-menu")?.classList.add("hidden");
  });

  // Lightbox close
  document.getElementById("close-chat-lightbox-btn")?.addEventListener("click", closeChatLightbox);
  document.getElementById("chat-image-lightbox")?.addEventListener("click", (e) => {
    if (e.target.id === "chat-image-lightbox") closeChatLightbox();
  });

  // Global delegate: clicking ANY chef avatar/name in Worldchat OR Community opens their Friend profile!
  document.addEventListener("click", (e) => {
    const chefBtn = e.target.closest("[data-open-chef-uid]");
    if (!chefBtn) return;
    e.stopPropagation();
    const uid = chefBtn.dataset.openChefUid;
    if (!uid) return;
    openChefProfileInFriends(uid, chefBtn.dataset.openChefName, chefBtn.dataset.openChefPhoto);
  });

  // Guest Gate Sign-In button inside Chat popover
  document.getElementById("chat-guest-signin-btn")?.addEventListener("click", () => {
    closeWorldChatPopover();
    openAuthModal();
  });

  // Friends search / refresh / mutual request actions
  document.getElementById("friends-search-input")?.addEventListener("input", renderFriendsDirectory);
  document.getElementById("friends-refresh-btn")?.addEventListener("click", loadFriendsDirectory);

  document.getElementById("chat-friends-panel")?.addEventListener("click", async (e) => {
    if (e.target.closest("[data-fp-close]")) {
      __socialState.selectedProfile = null;
      renderFriendsDirectory();
      return;
    }
    if (!authState.user) {
      openAuthModal();
      return;
    }
    const addBtn = e.target.closest("[data-fp-add]");
    if (addBtn) {
      const toUid = addBtn.dataset.fpAdd;
      try {
        await window.FireRecipeCloud.sendFriendRequest(authState.user.uid, toUid);
        __socialState.relationships.set(toUid, {
          fromUid: authState.user.uid,
          toUid,
          otherUid: toUid,
          status: "pending"
        });
        showToast("Friend request sent!");
        renderFriendsDirectory();
      } catch (err) {
        showToast(err?.message || "Could not send friend request.");
      }
      return;
    }
    const accBtn = e.target.closest("[data-fp-accept]");
    if (accBtn) {
      const fromUid = accBtn.dataset.fpAccept;
      try {
        await window.FireRecipeCloud.respondFriendRequest(fromUid, authState.user.uid, "accepted");
        __socialState.relationships.set(fromUid, {
          fromUid,
          toUid: authState.user.uid,
          otherUid: fromUid,
          status: "accepted"
        });
        updateFriendsPendingBadge();
        showToast("Friend request accepted!");
        renderFriendsDirectory();
      } catch (err) {
        showToast(err?.message || "Could not accept request.");
      }
      return;
    }
    const rejBtn = e.target.closest("[data-fp-reject]");
    if (rejBtn) {
      const fromUid = rejBtn.dataset.fpReject;
      try {
        await window.FireRecipeCloud.respondFriendRequest(fromUid, authState.user.uid, "rejected");
        __socialState.relationships.set(fromUid, {
          fromUid,
          toUid: authState.user.uid,
          otherUid: fromUid,
          status: "rejected"
        });
        updateFriendsPendingBadge();
        showToast("Request declined.");
        renderFriendsDirectory();
      } catch (err) {
        showToast(err?.message || "Could not decline request.");
      }
      return;
    }
    const remBtn = e.target.closest("[data-fp-remove]");
    if (remBtn) {
      const otherUid = remBtn.dataset.fpRemove;
      try {
        await window.FireRecipeCloud.removeFriendRelationship(authState.user.uid, otherUid);
        __socialState.relationships.delete(otherUid);
        updateFriendsPendingBadge();
        showToast("Removed from Friends list.");
        renderFriendsDirectory();
      } catch (err) {
        showToast(err?.message || "Could not remove friend.");
      }
      return;
    }
    const msgBtn = e.target.closest("[data-fp-message]");
    if (msgBtn) {
      const uid = msgBtn.dataset.fpMessage;
      const peer =
        __socialState.profiles.find((p) => p.uid === uid) ||
        (__socialState.selectedProfile?.uid === uid ? __socialState.selectedProfile : null);
      if (peer) openFriendThread(peer);
    }
  });

  document.getElementById("fc-back-btn")?.addEventListener("click", () => {
    if (__socialState.fcUnsub) { __socialState.fcUnsub(); __socialState.fcUnsub = null; }
    __socialState.activePeer = null;
    document.getElementById("friendchat-thread-view")?.classList.add("hidden");
    document.getElementById("friends-directory-view")?.classList.remove("hidden");
    renderFriendsDirectory();
  });

  document.getElementById("fc-toggle-friend-btn")?.addEventListener("click", async () => {
    const peer = __socialState.activePeer;
    if (!peer || !authState.user) return;
    try {
      await window.FireRecipeCloud.removeFriendRelationship(authState.user.uid, peer.uid);
      __socialState.relationships.delete(peer.uid);
      if (__socialState.fcUnsub) { __socialState.fcUnsub(); __socialState.fcUnsub = null; }
      __socialState.activePeer = null;
      document.getElementById("friendchat-thread-view")?.classList.add("hidden");
      document.getElementById("friends-directory-view")?.classList.remove("hidden");
      showToast("Unfriended.");
      renderFriendsDirectory();
    } catch (_) {}
  });

  // Private Friendchat Send / Delete / Lightbox
  document.getElementById("friendchat-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const peer = __socialState.activePeer;
    if (!peer || !authState.user) return;
    const inp = document.getElementById("friendchat-input");
    const text = inp?.value.trim() || "";
    const img = window.__fcPendingPhoto || "";
    if (!text && !img) return;
    try {
      await window.FireRecipeCloud.sendFriendChatMessage(authState.user, peer.uid, text, img, authState.user.photoURL || "");
      if (inp) inp.value = "";
      clearChatPhotoPreview("fc");
    } catch (err) {
      showToast(err?.message || "Could not send private message.");
    }
  });
  document.getElementById("friendchat-messages")?.addEventListener("click", async (e) => {
    const lbImg = e.target.closest("[data-lightbox-src]");
    if (lbImg) { openChatLightbox(lbImg.dataset.lightboxSrc); return; }
    const delBtn = e.target.closest("[data-fc-del]");
    if (delBtn) {
      try {
        await window.FireRecipeCloud.deleteFriendChatMessage(delBtn.dataset.fcChat, delBtn.dataset.fcDel);
        showToast("Message deleted.");
      } catch (_) {}
    }
  });

  // Admin Studio -> Chats (Worldchat | Private Chats) moderation & storage cleanup
  document.getElementById("admin-chat-subtabs")?.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-admin-chat-tab]");
    if (!tab) return;
    __adminChatTab = tab.dataset.adminChatTab;
    loadAdminChats();
  });
  document.getElementById("admin-refresh-chats-btn")?.addEventListener("click", loadAdminChats);
  document.getElementById("admin-chats-purge-expired-btn")?.addEventListener("click", async () => {
    if (!confirm("Purge all expired (24h+) Worldchat & private chat messages?")) return;
    const res = await window.FireRecipeCloud.purgeWorldChat({ onlyExpired: true });
    showToast(`Purged ${res.deleted} expired message(s).`);
    loadAdminChats();
  });
  document.getElementById("admin-chats-purge-all-btn")?.addEventListener("click", async () => {
    if (!confirm("Delete ALL Worldchat & private chat messages and photos?")) return;
    const res = await window.FireRecipeCloud.purgeWorldChat({ onlyExpired: false });
    showToast(`Cleared ${res.deleted} message(s) & photos.`);
    loadAdminChats();
  });
  document.getElementById("admin-worldchat-list")?.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-admin-del-wc-msg]");
    if (!btn) return;
    if (!confirm("Delete this Worldchat message?")) return;
    await window.FireRecipeCloud.deleteWorldChatMessage(btn.dataset.adminDelWcMsg).catch(() => {});
    showToast("Message deleted.");
    loadAdminChats();
  });
  document.getElementById("admin-chats-list")?.addEventListener("click", async (e) => {
    const wholeBtn = e.target.closest("[data-admin-del-whole-chat]");
    if (wholeBtn) {
      const label = wholeBtn.dataset.chatTitle || "this private chat";
      if (!confirm(`Delete the entire "${label}" thread and all messages?`)) return;
      const n = await window.FireRecipeCloud.deleteWholeFriendChat(wholeBtn.dataset.adminDelWholeChat).catch(() => 0);
      showToast(`Deleted chat (${n} messages).`);
      loadAdminChats();
      return;
    }
    const btn = e.target.closest("[data-admin-del-fc-msg]");
    if (!btn) return;
    await window.FireRecipeCloud.deleteFriendChatMessage(btn.dataset.adminDelFcChat, btn.dataset.adminDelFcMsg).catch(() => {});
    showToast("Message deleted.");
    loadAdminChats();
  });
})();

/* =========================================================
   V32 ENGINE: WIKI DISH DETAIL PREVIEW, SURPRISE ME PICKER,
   YOUTUBE TUTORIAL MODAL PLAYER, VICTORY ACHIEVEMENT FRAME
   (AUTO-SAVE PNG + WORLDCHAT SHARE) & UNIVERSAL KEYBOARD LIFT
   ========================================================= */

window.__wikiPreviewRecipe = null;
window.__wikiPreviewItem = null;

async function buildPreviewFromWikiItem(item) {
  let meal = { ...item };
  if (meal.source === "themealdb-lite" && meal.idMeal) {
    try {
      const d = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(meal.idMeal)}`).then((r) => r.json());
      if (d.meals && d.meals[0]) {
        meal = { ...d.meals[0], strMealThumb: sanitizeHttpsImageUrl(d.meals[0].strMealThumb), source: "themealdb" };
      }
    } catch (_) {}
  } else if (meal.source === "thecocktaildb-lite" && meal.idDrink) {
    try {
      const d = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(meal.idDrink)}`).then((r) => r.json());
      const dr = d.drinks?.[0];
      if (dr) {
        meal = {
          ...dr,
          source: "thecocktaildb",
          strMeal: dr.strDrink,
          strArea: dr.strAlcoholic || "Drink",
          strCategory: "Drinks",
          strMealThumb: sanitizeHttpsImageUrl(dr.strDrinkThumb)
        };
      }
    } catch (_) {}
  }

  const cachedPhoto = typeof getCachedWikiPhoto === "function" ? getCachedWikiPhoto(meal.strMeal) : "";
  const photo = meal.strMealThumb && meal.strMealThumb !== DEFAULT_COVER ? meal.strMealThumb : cachedPhoto || DEFAULT_COVER;
  const enText = (v) => (v && typeof v === "object" ? v.en || v.ru || "" : String(v || ""));
  let ingredients = [];
  let steps = [];
  let description = `${meal.strArea || "Global"} ${(meal.strCategory || "dish").toLowerCase()} from the FireRecipe Wiki.`;
  let prepMinutes = 15;
  let cookMinutes = 25;
  let servings = Math.max(1, parseInt(meal.servings || meal.rawUnitools?.baseServings || meal.rawRecipeDb?.servings || meal.rawDummy?.servings || 4, 10) || 4);
  let nutrition = null;

  if (meal.source === "fireclassics" && Array.isArray(meal.ingredients)) {
    ingredients = meal.ingredients.map((i) => ({ ...i }));
    steps = (meal.steps || []).map((s) => (typeof s === "string" ? { text: s, timerMinutes: smartDetectTimerMinutes(s), tip: generateChefTipForStep(s) } : { ...s }));
    prepMinutes = meal.prepMinutes || 15;
    cookMinutes = meal.cookMinutes || 20;
  } else if (meal.source === "unitools" && meal.rawUnitools) {
    const r = meal.rawUnitools;
    description = enText(r.summary) || description;
    prepMinutes = Math.max(0, Number(r.prepMinutes) || 15);
    cookMinutes = Math.max(0, Number(r.cookMinutes) || 25);
    servings = Math.max(1, Number(r.baseServings) || 4);
    ingredients = (Array.isArray(r.ingredients) ? r.ingredients : []).map((ing) => {
      if (typeof ing === "string") {
        const m = parseMeasureToMetric(ing, ing);
        return { amount: m.amount, unit: m.unit, name: ing };
      }
      const name = enText(ing?.name || ing?.item || "Ingredient");
      const m = parseMeasureToMetric(`${ing?.quantity ?? ing?.amount ?? 100} ${ing?.unit || "g"}`, name);
      return { amount: m.amount, unit: m.unit, name };
    });
    const rawSteps = Array.isArray(r.steps)
      ? r.steps.map((s) => (typeof s === "string" ? s : enText(s.text || s.instruction))).filter(Boolean)
      : smartBreakDownSteps(enText(r.steps));
    steps = rawSteps.map((text) => ({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }));
    if (r.nutritionPerServing?.calories) {
      const n = r.nutritionPerServing;
      nutrition = {
        kcal: Math.round(Number(n.calories) || 0),
        protein: Math.round(Number(n.proteinG || n.protein) || 0),
        fat: Math.round(Number(n.fatG || n.fat) || 0),
        carbs: Math.round(Number(n.carbsG || n.carbs) || 0),
        sugar: Math.round(Number(n.sugarG || n.sugar) || 0)
      };
    }
  } else if (meal.source === "bbcgoodfood" && meal.rawBbc) {
    const b = meal.rawBbc;
    description = b.Description || description;
    ingredients = (Array.isArray(b.Ingredients) ? b.Ingredients : []).map((line) => {
      const m = parseMeasureToMetric(line, line);
      return { amount: m.amount, unit: m.unit, name: line };
    });
    const rawSteps = Array.isArray(b.Method) ? b.Method : smartBreakDownSteps(String(b.Method || ""));
    steps = rawSteps.map((text) => ({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }));
  } else if (meal.source === "recipedb" && meal.rawRecipeDb) {
    const r = meal.rawRecipeDb;
    description = r.description || description;
    ingredients = (Array.isArray(r.ingredients) ? r.ingredients : []).map((line) => {
      const m = parseMeasureToMetric(String(line), String(line));
      return { amount: m.amount, unit: m.unit, name: String(line) };
    });
    steps = smartBreakDownSteps(Array.isArray(r.directions) ? r.directions.join("\n") : String(r.directions || "")).map((text) => ({
      text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text)
    }));
    if (r.calories) {
      nutrition = {
        kcal: Math.round(Number(r.calories) / servings),
        protein: Math.round((Number(r.protein) || 0) / servings),
        fat: Math.round((Number(r.fat) || 0) / servings),
        carbs: Math.round((Number(r.carbs) || 0) / servings),
        sugar: 0
      };
    }
  } else if (meal.source === "dummyjson" && meal.rawDummy) {
    const d = meal.rawDummy;
    prepMinutes = Number(d.prepTimeMinutes) || 15;
    cookMinutes = Number(d.cookTimeMinutes) || 20;
    servings = Math.max(1, Number(d.servings) || 4);
    ingredients = (d.ingredients || []).map((line) => {
      const m = parseMeasureToMetric(line, line);
      return { amount: m.amount, unit: m.unit, name: line };
    });
    steps = (d.instructions || []).map((text) => ({ text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text) }));
  } else if (meal.source === "themealdb" || meal.source === "thecocktaildb") {
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`]?.trim();
      const meas = meal[`strMeasure${i}`]?.trim() || "";
      if (!name) continue;
      const m = parseMeasureToMetric(meas, name);
      ingredients.push({ amount: m.amount, unit: m.unit, name });
    }
    steps = smartBreakDownSteps(meal.strInstructions || "").map((text) => ({
      text, timerMinutes: smartDetectTimerMinutes(text), tip: generateChefTipForStep(text)
    }));
  }

  if (!ingredients.length) ingredients = [{ amount: 100, unit: "g", name: meal.strMeal || "Main ingredient" }];
  if (!steps.length) steps = [{ text: `Prepare and cook ${meal.strMeal || "this dish"} to taste.`, timerMinutes: 10, tip: "Taste and season before plating." }];

  return {
    id: `wiki-prev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: meal.strMeal || "World Dish",
    description,
    category: mapWorldCategory(meal.strCategory),
    tags: Array.from(new Set([meal.strArea, meal.strCategory].filter(Boolean))),
    prepMinutes,
    cookMinutes,
    servings,
    photo,
    nutrition,
    ingredients,
    steps
  };
}

async function openWikiDishPreview(item) {
  if (!item) return;
  showToast(`Opening ${item.strMeal || "dish"}...`);
  const previewRecipe = await buildPreviewFromWikiItem(item);
  window.__wikiPreviewRecipe = previewRecipe;
  window.__wikiPreviewItem = item;
  if (typeof communityState !== "undefined") communityState.openPost = null;
  state.openRecipeId = previewRecipe.id;
  renderRecipeModal();
  const modal = document.getElementById("recipe-modal");
  modal?.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  pushOverlayHistory("recipe");
  focusInitialOverlayElement(modal, "#close-modal-btn");
}

// 2. Surprise Me Style & Nation Picker
function openWikiSurpriseModal() {
  const modal = document.getElementById("wiki-surprise-modal");
  if (!modal) return;
  const stSel = document.getElementById("surprise-style-select");
  const arSel = document.getElementById("surprise-area-select");
  if (stSel) stSel.value = wikiState.style || "";
  if (arSel) arSel.value = wikiState.area || "";
  modal.classList.remove("hidden");
}

function closeWikiSurpriseModal() {
  document.getElementById("wiki-surprise-modal")?.classList.add("hidden");
}

// 3. Dedicated YouTube Recipe Tutorial Video List & Fullscreen Modal Player
async function openYouTubeTutorialModal(dishTitle) {
  const modal = document.getElementById("yt-tutorial-modal");
  const resEl = document.getElementById("yt-tutorial-results");
  const wrap = document.getElementById("yt-tutorial-player-wrap");
  const iframe = document.getElementById("yt-tutorial-iframe");
  const noteEl = document.getElementById("yt-tutorial-query-note");
  const extLink = document.getElementById("yt-tutorial-ext-link");
  if (!modal || !resEl) return;

  const query = `${String(dishTitle || "").trim()} tutorial recipe`;
  if (noteEl) noteEl.textContent = `Searching: "${query}"`;
  if (extLink) extLink.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  if (wrap) wrap.classList.add("hidden");
  if (iframe) iframe.src = "";
  resEl.innerHTML = `<div class="admin-empty-note">Searching YouTube tutorials...</div>`;
  modal.classList.remove("hidden");

  let pool = [];
  try {
    const cached = sessionStorage.getItem("fireRecipe_ytNode_v1");
    if (cached) pool.push(JSON.parse(cached));
  } catch (_) {}
  try {
    const c = new AbortController();
    const tm = setTimeout(() => c.abort(), 2800);
    const inv = await fetch("https://api.invidious.io/instances.json?sort_by=health", { signal: c.signal }).then((r) => r.json());
    clearTimeout(tm);
    if (Array.isArray(inv)) {
      inv.forEach((entry) => {
        const info = entry?.[1];
        if (info && info.api && info.type === "https" && info.uri) {
          pool.push({ type: "invidious", base: info.uri.replace(/\/$/, "") });
        }
      });
    }
  } catch (_) {}
  [
    { type: "invidious", base: "https://inv.nadeko.net" },
    { type: "invidious", base: "https://invidious.nerdvpn.de" },
    { type: "piped", base: "https://pipedapi.kavin.rocks" },
    { type: "piped", base: "https://pipedapi.adminforge.de" },
    { type: "piped", base: "https://pipedapi.ducks.party" },
    { type: "piped", base: "https://api.piped.yt" }
  ].forEach((n) => pool.push(n));
  const seen = new Set();
  pool = pool.filter((n) => {
    if (!n?.base || seen.has(n.base)) return false;
    seen.add(n.base);
    return true;
  }).slice(0, 8);

  let videos = [];
  for (const node of pool) {
    try {
      const c = new AbortController();
      const tm = setTimeout(() => c.abort(), 3500);
      const url =
        node.type === "invidious"
          ? `${node.base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`
          : `${node.base}/search?q=${encodeURIComponent(query)}&filter=videos`;
      const r = await fetch(url, { signal: c.signal });
      clearTimeout(tm);
      if (!r.ok) continue;
      const data = await r.json();
      if (node.type === "invidious" && Array.isArray(data)) {
        videos = data
          .filter((it) => it && it.videoId)
          .slice(0, 8)
          .map((it) => ({
            id: it.videoId,
            title: it.title || "Tutorial Video",
            author: it.author || "YouTube",
            thumb: it.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${it.videoId}/mqdefault.jpg`
          }));
      } else if (Array.isArray(data?.items)) {
        videos = data.items
          .map((it) => {
            const vid = extractYouTubeVideoId(`https://youtube.com${it.url || ""}`);
            return vid
              ? { id: vid, title: it.title || "Tutorial Video", author: it.uploaderName || "YouTube", thumb: it.thumbnail || `https://i.ytimg.com/vi/${vid}/mqdefault.jpg` }
              : null;
          })
          .filter(Boolean)
          .slice(0, 8);
      }
      if (videos.length) {
        try { sessionStorage.setItem("fireRecipe_ytNode_v1", JSON.stringify(node)); } catch (_) {}
        break;
      }
    } catch (_) {}
  }

  if (!videos.length) {
    resEl.innerHTML = `<div class="admin-empty-note">Search nodes are busy right now. Tap <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(query)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-terracotta);font-weight:700;">Open YouTube ↗</a> to watch tutorials directly!</div>`;
    return;
  }
  resEl.innerHTML = videos
    .map(
      (v) => `
    <button type="button" class="yt-tut-item" data-yt-tut-id="${escapeHtml(v.id)}">
      <img src="${escapeHtml(v.thumb)}" alt="" loading="lazy" />
      <div class="yt-tut-info">
        <strong>${escapeHtml(v.title)}</strong>
        <small>${escapeHtml(v.author)}</small>
      </div>
    </button>`
    )
    .join("");
}

function closeYouTubeTutorialModal() {
  const iframe = document.getElementById("yt-tutorial-iframe");
  if (iframe) iframe.src = "";
  document.getElementById("yt-tutorial-player-wrap")?.classList.add("hidden");
  document.getElementById("yt-tutorial-modal")?.classList.add("hidden");
}

// 4. Dish Complete! Polaroid / Chef-Badge Victory Photo Frame & Achievements
const VICTORY_COUNT_KEY = "fireRecipe_cookCount_v1";
const __victoryState = {
  recipe: null,
  imgEl: null,
  achievement: "First Flame Chef"
};

function computeVictoryAchievement(recipe) {
  let count = 0;
  try {
    count = Number(localStorage.getItem(VICTORY_COUNT_KEY) || "0") || 0;
  } catch (_) {}
  const nextCount = count + 1;
  try { localStorage.setItem(VICTORY_COUNT_KEY, String(nextCount)); } catch (_) {}
  const hour = new Date().getHours();
  if (nextCount === 1) return "First Flame Chef";
  if (hour >= 22 || hour < 5) return "Midnight Chef";
  if (/dessert|sweet|cake|cookie/i.test(recipe?.category || "")) return "Sweet Artist";
  if ((recipe?.cookMinutes || 0) <= 20 && (recipe?.prepMinutes || 0) <= 15) return "Quick Fire Pro";
  if (nextCount >= 10) return "Kitchen Legend";
  if (nextCount >= 5) return "Skillet Master";
  if (nextCount >= 3) return "Rising Line Cook";
  return "Home Chef Star";
}

function renderVictoryCanvasFrame() {
  const canvas = document.getElementById("victory-photo-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const rec = __victoryState.recipe;
  const chefName = authState.user?.displayName || "FireRecipe Chef";
  const nowStr = new Date().toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  // Fiery ember-to-obsidian background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c0b06");
  bg.addColorStop(0.55, "#120705");
  bg.addColorStop(1, "#2a0e05");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft radiant hearth glow behind header & bottom flames
  const topGlow = ctx.createRadialGradient(W / 2, 120, 30, W / 2, 120, 560);
  topGlow.addColorStop(0, "rgba(255, 130, 35, 0.34)");
  topGlow.addColorStop(1, "rgba(255, 80, 15, 0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, 520);

  const botGlow = ctx.createRadialGradient(W / 2, H - 40, 60, W / 2, H - 40, 680);
  botGlow.addColorStop(0, "rgba(255, 145, 28, 0.42)");
  botGlow.addColorStop(0.5, "rgba(220, 58, 18, 0.22)");
  botGlow.addColorStop(1, "rgba(220, 58, 18, 0)");
  ctx.fillStyle = botGlow;
  ctx.fillRect(0, H - 560, W, 560);

  // Molten gold -> flame orange -> crimson outer border
  const borderGrad = ctx.createLinearGradient(0, 0, W, H);
  borderGrad.addColorStop(0, "#ffb84d");
  borderGrad.addColorStop(0.5, "#f95c1e");
  borderGrad.addColorStop(1, "#ff2a2a");
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = "rgba(255, 224, 150, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // Stylized decorative vector flame wave along the bottom edge
  const drawFlameLayer = (baseY, amp, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(24, H - 24);
    for (let x = 24; x <= W - 24; x += 48) {
      const peak = baseY - (Math.sin(x * 0.022) * 0.5 + 0.5) * amp - ((x / 48) % 2 === 0 ? amp * 0.35 : 0);
      ctx.quadraticCurveTo(x + 24, peak, x + 48, baseY);
    }
    ctx.lineTo(W - 24, H - 24);
    ctx.closePath();
    ctx.fill();
  };
  drawFlameLayer(H - 64, 58, "rgba(217, 50, 18, 0.46)");
  drawFlameLayer(H - 44, 36, "rgba(251, 130, 28, 0.52)");
  drawFlameLayer(H - 28, 20, "rgba(255, 214, 92, 0.5)");

  // Glowing Header Ribbon (Brand + Date/Time + Achievement)
  const headGrad = ctx.createLinearGradient(54, 54, W - 54, 182);
  headGrad.addColorStop(0, "rgba(70, 22, 10, 0.92)");
  headGrad.addColorStop(1, "rgba(38, 12, 8, 0.92)");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.roundRect(54, 54, W - 108, 132, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 160, 72, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#ffaa44";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("FireRecipe", 88, 118);
  ctx.fillStyle = "#ffdcc2";
  ctx.font = "600 24px -apple-system, sans-serif";
  ctx.fillText(nowStr, 88, 156);

  // Fiery Achievement Badge Pill inside header
  const ach = __victoryState.achievement;
  ctx.font = "bold 25px -apple-system, sans-serif";
  const badgeW = Math.min(440, ctx.measureText(ach).width + 62);
  const badgeGrad = ctx.createLinearGradient(W - 86 - badgeW, 88, W - 86, 152);
  badgeGrad.addColorStop(0, "#ff7a1a");
  badgeGrad.addColorStop(1, "#e12d2d");
  ctx.fillStyle = badgeGrad;
  ctx.beginPath();
  ctx.roundRect(W - 86 - badgeW, 88, badgeW, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(ach, W - 86 - badgeW + 30, 129);

  // Dish Photo Window with warm glowing frame
  const px = 54, py = 212, pw = W - 108, ph = 808;
  ctx.fillStyle = "#0e0604";
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.fill();
  const img = __victoryState.imgEl;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.clip();
  if (img && img.width && img.height) {
    const scale = Math.max(pw / img.width, ph / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = "rgba(255, 224, 194, 0.72)";
    ctx.font = "600 32px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Tap Take Photo or Choose Photo above!", W / 2, py + ph / 2);
    ctx.textAlign = "left";
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(255, 166, 77, 0.65)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.stroke();

  // Bottom Flame Caption Area (ZERO URL link!)
  ctx.fillStyle = "#fff4ea";
  const dishTitle = String(rec?.title || "Homemade Masterpiece");
  let titleSize = 46;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  while (titleSize > 26 && ctx.measureText(dishTitle).width > W - 128) {
    titleSize -= 2;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
  }
  ctx.fillText(dishTitle, 64, 1102);

  ctx.fillStyle = "#ffcc99";
  ctx.font = "600 28px -apple-system, sans-serif";
  ctx.fillText(`Cooked by ${chefName} • Dish Complete!`, 64, 1154);

  ctx.fillStyle = "#ff8533";
  ctx.font = "bold 26px -apple-system, sans-serif";
  ctx.fillText(`Awarded: ${ach}`, 64, 1208);
}

function openVictoryPhotoModal(recipe) {
  __victoryState.recipe = recipe || null;
  __victoryState.imgEl = null;
  __victoryState.achievement = computeVictoryAchievement(recipe);
  const pill = document.getElementById("victory-achievement-pill");
  if (pill) pill.textContent = `🏅 ${__victoryState.achievement}`;
  document.getElementById("victory-photo-modal")?.classList.remove("hidden");
  renderVictoryCanvasFrame();
  // Preload dish's cover photo ONLY if data URI or same-origin (avoids CORS error & tainted PNG canvas!)
  const pSrc = recipe?.photo || "";
  if (pSrc && (pSrc.startsWith("data:image/") || pSrc.startsWith("assets/") || pSrc.startsWith(location.origin))) {
    const im = new Image();
    im.onload = () => {
      if (!__victoryState.imgEl) {
        __victoryState.imgEl = im;
        renderVictoryCanvasFrame();
      }
    };
    im.src = pSrc;
  }
}

function downloadVictoryPng() {
  const canvas = document.getElementById("victory-photo-canvas");
  if (!canvas) return;
  try {
    const a = document.createElement("a");
    const slug = String(__victoryState.recipe?.title || "dish").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32);
    a.download = `firerecipe-${slug}.png`;
    a.href = canvas.toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast("Saved Victory PNG to your device!");
  } catch (_) {
    showToast("Tap Take Photo or Choose Photo first so your browser allows PNG export!");
  }
}

// 5. Universal Mobile Keyboard Auto-Lift (ALL inputs / textareas / modals!)
(function setupUniversalKeyboardLift() {
  const updateKbInset = () => {
    const vv = window.visualViewport;
    if (!vv) return;
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty("--kb-inset", `${kb}px`);
  };
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateKbInset);
    window.visualViewport.addEventListener("scroll", updateKbInset);
  }
  document.addEventListener("focusin", (e) => {
    const el = e.target;
    if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    if (el.type === "checkbox" || el.type === "radio" || el.type === "range" || el.type === "file") return;
    const scrollIntoSafeZone = () => {
      updateKbInset();
      try {
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      } catch (_) {}
    };
    setTimeout(scrollIntoSafeZone, 90);
    setTimeout(scrollIntoSafeZone, 280);
  });
})();

// Wire all V32 Events
(function setupV32Events() {
  // Surprise Me picker
  document.getElementById("close-wiki-surprise-btn")?.addEventListener("click", closeWikiSurpriseModal);
  document.getElementById("surprise-spin-btn")?.addEventListener("click", async () => {
    await ensureWikiCatalogLoaded();
    const st = (document.getElementById("surprise-style-select")?.value || "").toLowerCase();
    const ar = (document.getElementById("surprise-area-select")?.value || "").toLowerCase();
    let pool = wikiState.catalog.filter((it) => {
      const hay = `${it.strMeal || ""} ${it.strCategory || ""} ${it.strTags || ""}`.toLowerCase();
      const areaOk = !ar || String(it.strArea || "").toLowerCase() === ar;
      const styleOk = !st || hay.includes(st);
      return areaOk && styleOk;
    });
    if (!pool.length) {
      pool = wikiState.catalog.filter((it) => !ar || String(it.strArea || "").toLowerCase() === ar);
    }
    if (!pool.length) pool = wikiState.catalog;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    closeWikiSurpriseModal();
    openWikiDishPreview(pick);
  });

  // YouTube Tutorial Modal
  document.getElementById("close-yt-tutorial-btn")?.addEventListener("click", closeYouTubeTutorialModal);
  document.getElementById("yt-tutorial-results")?.addEventListener("click", (e) => {
    const item = e.target.closest("[data-yt-tut-id]");
    if (!item) return;
    const vid = item.dataset.ytTutId;
    const wrap = document.getElementById("yt-tutorial-player-wrap");
    const iframe = document.getElementById("yt-tutorial-iframe");
    document.querySelectorAll(".yt-tut-item").forEach((b) => b.classList.toggle("active", b === item));
    if (iframe) iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?autoplay=1&rel=0`;
    wrap?.classList.remove("hidden");
    const bodyEl = document.querySelector(".yt-tutorial-body");
    if (bodyEl) bodyEl.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Victory Photo Frame Modal
  document.getElementById("close-victory-photo-btn")?.addEventListener("click", () => {
    document.getElementById("victory-photo-modal")?.classList.add("hidden");
  });
  document.getElementById("victory-take-photo-btn")?.addEventListener("click", () => {
    document.getElementById("victory-camera-input")?.click();
  });
  document.getElementById("victory-choose-photo-btn")?.addEventListener("click", () => {
    document.getElementById("victory-gallery-input")?.click();
  });
  const handleVictoryFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        __victoryState.imgEl = im;
        renderVictoryCanvasFrame();
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };
  document.getElementById("victory-camera-input")?.addEventListener("change", handleVictoryFile);
  document.getElementById("victory-gallery-input")?.addEventListener("change", handleVictoryFile);
  document.getElementById("victory-save-only-btn")?.addEventListener("click", downloadVictoryPng);
  document.getElementById("victory-save-share-btn")?.addEventListener("click", async () => {
    // 1. Always save PNG to device first!
    downloadVictoryPng();
    if (!authState.user || !isUserApproved()) {
      openAuthModal();
      showToast("Saved PNG! Sign in to share your victory in Worldchat.");
      return;
    }
    // 2. Compress canvas to <= 640px JPEG for Worldchat (free Spark safe!)
    const srcCanvas = document.getElementById("victory-photo-canvas");
    if (!srcCanvas) return;
    try {
      const thumb = document.createElement("canvas");
      thumb.width = 560;
      thumb.height = 684;
      thumb.getContext("2d").drawImage(srcCanvas, 0, 0, 560, 684);
      let dataUrl = thumb.toDataURL("image/jpeg", 0.72);
      if (dataUrl.length > 130000) dataUrl = thumb.toDataURL("image/jpeg", 0.55);
      const msg = `Just finished cooking "${__victoryState.recipe?.title || "a dish"}" and unlocked ${__victoryState.achievement}!`;
      await window.FireRecipeCloud.sendWorldChatMessage(authState.user, msg, authState.user.photoURL || "", dataUrl);
      document.getElementById("victory-photo-modal")?.classList.add("hidden");
      openWorldChatPopover();
      setChatPopoverMode("world");
      showToast("Saved PNG & shared to Worldchat!");
    } catch (err) {
      showToast(err?.message || "Saved PNG locally — could not post to Worldchat.");
    }
  });
})();

/* =========================================================
   V33 ENGINE: 4-PAGE +NEW RECIPE EDITOR WIZARD CONTROLLER
   ========================================================= */
let __editorPageIdx = 0;
function setEditorPage(idx) {
  const clamped = Math.max(0, Math.min(3, Number(idx) || 0));
  __editorPageIdx = clamped;
  document.querySelectorAll("[data-editor-page-panel]").forEach((p) => {
    p.classList.toggle("hidden", Number(p.dataset.editorPagePanel) !== clamped);
  });
  document.querySelectorAll("[data-editor-page]").forEach((t) => {
    const act = Number(t.dataset.editorPage) === clamped;
    t.classList.toggle("active", act);
    t.setAttribute("aria-selected", String(act));
  });
  const prevBtn = document.getElementById("editor-prev-btn");
  const nextBtn = document.getElementById("editor-next-btn");
  const saveBtn = document.getElementById("save-recipe-btn");
  const indEl = document.getElementById("editor-page-indicator");
  if (prevBtn) prevBtn.disabled = clamped === 0;
  if (nextBtn) nextBtn.classList.toggle("hidden", clamped === 3);
  if (saveBtn) saveBtn.classList.toggle("hidden", clamped !== 3);
  if (indEl) indEl.textContent = `Step ${clamped + 1} of 4`;
  const card = document.querySelector("#editor-modal .modal-card");
  if (card) card.scrollTop = 0;
}

(function setupV33WizardEvents() {
  document.getElementById("editor-step-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-editor-page]");
    if (btn) setEditorPage(btn.dataset.editorPage);
  });
  document.getElementById("editor-prev-btn")?.addEventListener("click", () => {
    if (__editorPageIdx > 0) setEditorPage(__editorPageIdx - 1);
  });
  document.getElementById("editor-next-btn")?.addEventListener("click", () => {
    if (__editorPageIdx < 3) setEditorPage(__editorPageIdx + 1);
  });
  // Smart jump to the page containing any missing required field when submitting
  document.getElementById("save-recipe-btn")?.addEventListener("click", () => {
    const titleVal = document.getElementById("recipe-title-input")?.value.trim();
    if (!titleVal) {
      setEditorPage(0);
      document.getElementById("recipe-title-input")?.focus();
    }
  });
  setEditorPage(0);
})();

/* =========================================================
   V34 ENGINE: 72H SOCIAL FEED, FRIEND CHAT UNREAD BADGES +
   DING, WORLDWIDE DISH OF THE DAY, CHEF USER CARD & VI WIKI
   ========================================================= */

const FRIEND_READ_KEY = "fireRecipe_friendRead_v1";
const FEED_EMOJIS = ["🔥", "❤️", "👍", "😋", "👏"];
let __feedPosts = [];
let __feedUnsub = null;
let __feedSort = "newest";
let __feedCompact = false;
let __feedPendingPhoto = "";
let __feedPrivacy = "public";
let __feedAllowedUids = [];
let __feedAttachedRecipe = null;
let __feedRecipeOnly = false;
let __feedSubscribedKey = "";
let __favPickerMode = "favdish";
let __feedRenderLimit = 15;
const FEED_CACHE_KEY = "fireRecipe_feedCache_v1";

function loadFeedCache() {
  try {
    const raw = localStorage.getItem(FEED_CACHE_KEY);
    if (!raw) return;
    const arr = JSON.parse(raw);
    if (Array.isArray(arr) && arr.length && !__feedPosts.length) {
      __feedPosts = arr;
    }
  } catch (_) {}
}

function saveFeedCache(posts) {
  try {
    // Store metadata/text + non-huge images so cache stays tiny & instant (<10ms load!)
    const compact = (posts || [])
      .filter((p) => p.privacy === "public" || !p.privacy)
      .slice(0, 20)
      .map((p) => ({
        ...p,
        imageDataUrl: p.imageDataUrl && p.imageDataUrl.length < 40000 ? p.imageDataUrl : ""
      }));
    localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(compact));
  } catch (_) {}
}
let __fcSummaryUnsub = null;
let __fcUnreadMap = {}; // otherUid -> count
let __fcInitialSummariesDone = false;
let __fcLastSeenAtMap = {};
let __selectedMoodEmoji = "";

try {
  __fcLastSeenAtMap = JSON.parse(localStorage.getItem(FRIEND_READ_KEY) || "{}") || {};
} catch (_) {}

function getUnreadCountForPeer(uid) {
  return __fcUnreadMap[uid] || 0;
}

function getTotalFriendUnread() {
  return Object.values(__fcUnreadMap).reduce((s, n) => s + (n || 0), 0);
}

function updateCombinedChatBadges() {
  const worldBadge = document.getElementById("worldchat-unread-badge");
  const friendUnread = getTotalFriendUnread();
  const totalUnread = (__wcUnreadCount || 0) + friendUnread;
  if (worldBadge) {
    if (totalUnread > 0 && !__wcPopoverOpen) {
      worldBadge.textContent = totalUnread > 99 ? "99+" : String(totalUnread);
      worldBadge.classList.remove("hidden");
    } else if (__wcPopoverOpen) {
      worldBadge.classList.add("hidden");
    }
  }
  const fBadge = document.getElementById("friends-pending-badge");
  if (fBadge) {
    const myUid = authState.user?.uid || "";
    let incomingReqs = 0;
    __socialState.relationships.forEach((rel) => {
      if (rel.status === "pending" && rel.toUid === myUid) incomingReqs += 1;
    });
    const combined = incomingReqs + friendUnread;
    if (combined > 0) {
      fBadge.textContent = combined > 99 ? "99+" : String(combined);
      fBadge.classList.remove("hidden");
    } else {
      fBadge.classList.add("hidden");
    }
  }
  if (typeof syncFloatingOrbsVisibility === "function") syncFloatingOrbsVisibility();
}

const __origUpdateWcUnreadV34 = updateWcUnreadBadge;
updateWcUnreadBadge = function () {
  __origUpdateWcUnreadV34();
  updateCombinedChatBadges();
};

const __origUpdateFriendsBadgeV34 = updateFriendsPendingBadge;
updateFriendsPendingBadge = function () {
  __origUpdateFriendsBadgeV34();
  updateCombinedChatBadges();
};

function startFriendChatSummaryWatcher() {
  if (__fcSummaryUnsub || !authState.user?.uid || !isUserApproved() || !window.FireRecipeCloud?.subscribeFriendChatSummaries) return;
  __fcSummaryUnsub = window.FireRecipeCloud.subscribeFriendChatSummaries(authState.user.uid, (summaries) => {
    const myUid = authState.user?.uid || "";
    let newlyArrived = 0;
    const nextUnread = {};
    summaries.forEach((s) => {
      if (!s.otherUid) return;
      const lastRead = Number(__fcLastSeenAtMap[s.chatId] || 0);
      const isViewingThread =
        __wcPopoverOpen && __socialState.chatMode === "friends" && __socialState.activePeer?.uid === s.otherUid;
      if (isViewingThread && s.lastAtMs) {
        __fcLastSeenAtMap[s.chatId] = s.lastAtMs;
        try { localStorage.setItem(FRIEND_READ_KEY, JSON.stringify(__fcLastSeenAtMap)); } catch (_) {}
        return;
      }
      if (s.lastSenderUid && s.lastSenderUid !== myUid && s.lastAtMs > lastRead) {
        nextUnread[s.otherUid] = 1;
        if (__fcInitialSummariesDone && s.lastAtMs > (Number(__fcUnreadMap[`_ts_${s.chatId}`]) || 0)) {
          newlyArrived += 1;
        }
        nextUnread[`_ts_${s.chatId}`] = s.lastAtMs;
      }
    });
    // Strip internal _ts_ keys from total count
    const cleanUnread = {};
    Object.keys(nextUnread).forEach((k) => {
      if (!k.startsWith("_ts_")) cleanUnread[k] = nextUnread[k];
    });
    __fcUnreadMap = cleanUnread;
    __fcInitialSummariesDone = true;
    updateCombinedChatBadges();
    if (newlyArrived > 0) {
      playChatTingChime();
    }
    if (__wcPopoverOpen && __socialState.chatMode === "friends" && !__socialState.activePeer) {
      renderFriendsDirectory();
    }
  });
}

// Mark friend thread as read when opened
const __origOpenFriendThreadV34 = openFriendThread;
openFriendThread = function (peer) {
  __origOpenFriendThreadV34(peer);
  if (peer?.uid && authState.user?.uid && window.FireRecipeCloud?.getFriendChatId) {
    const cid = window.FireRecipeCloud.getFriendChatId(authState.user.uid, peer.uid);
    __fcLastSeenAtMap[cid] = Date.now();
    try { localStorage.setItem(FRIEND_READ_KEY, JSON.stringify(__fcLastSeenAtMap)); } catch (_) {}
    delete __fcUnreadMap[peer.uid];
    updateCombinedChatBadges();
  }
};

// Unified Feed UI & Actions (v36: Privacy + Recipe-Attached Permanent Posts + Legacy Community Merge!)
function setFeedAttachedRecipe(rec) {
  __feedAttachedRecipe = rec || null;
  const bar = document.getElementById("feed-attached-recipe-bar");
  const img = document.getElementById("feed-attached-recipe-img");
  const ttl = document.getElementById("feed-attached-recipe-title");
  if (!bar) return;
  if (__feedAttachedRecipe?.title) {
    if (img) img.src = __feedAttachedRecipe.photo || DEFAULT_COVER;
    if (ttl) ttl.textContent = trDish(__feedAttachedRecipe.title);
    bar.classList.remove("hidden");
  } else {
    bar.classList.add("hidden");
  }
}

function setFeedPrivacyUI(mode) {
  __feedPrivacy = mode === "friends" || mode === "custom" ? mode : "public";
  const lbl = document.getElementById("feed-privacy-label");
  if (lbl) {
    lbl.textContent =
      __feedPrivacy === "friends"
        ? "Friends"
        : __feedPrivacy === "custom"
        ? `Selected (${__feedAllowedUids.length})`
        : "Public";
  }
  document.querySelectorAll("[data-feed-privacy]").forEach((btn) => {
    const act = btn.dataset.feedPrivacy === __feedPrivacy;
    btn.classList.toggle("active", act);
    btn.setAttribute("aria-checked", String(act));
  });
}

function openFeedWithRecipe(rec) {
  if (!requireRegisteredAccount("post a recipe to Feed", { closeRecipeFirst: false })) return;
  state.activeCategory = "Community";
  window.__exploreSubTab = "feed";
  renderCategories();
  syncExploreSubtabUI();
  setFeedAttachedRecipe(rec);
  const ta = document.getElementById("feed-composer-text");
  if (ta) {
    if (!ta.value.trim()) ta.value = `Just cooked ${rec.title}! Check out my recipe below:`;
    setTimeout(() => ta.focus(), 120);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getCombinedFeedItems() {
  const merged = [...__feedPosts];
  const seenTitles = new Set(
    merged
      .filter((p) => p.recipe?.title)
      .map((p) => `${p.uid}:${String(p.recipe.title).toLowerCase()}`)
  );
  // Smoothly include legacy communityRecipes as permanent recipe-attached Feed items!
  (communityState?.posts || []).forEach((cp) => {
    const key = `${cp.authorUid || ""}:${String(cp.title || "").toLowerCase()}`;
    if (!cp.title || seenTitles.has(key)) return;
    seenTitles.add(key);
    merged.push({
      id: `comm_${cp.id}`,
      isLegacyCommunity: true,
      legacyPost: cp,
      uid: cp.authorUid || "",
      authorName: cp.authorName || "FireRecipe Chef",
      authorPhotoURL: cp.authorPhotoURL || "",
      text: cp.description || "",
      imageDataUrl: "",
      privacy: "public",
      allowedUids: [],
      isPermanent: true,
      recipe: {
        id: cp.id,
        title: cp.title,
        category: cp.category || "Dinner",
        description: cp.description || "",
        prepMinutes: cp.prepMinutes || 0,
        cookMinutes: cp.cookMinutes || 0,
        servings: cp.servings || 2,
        photo: cp.photo || DEFAULT_COVER,
        ingredients: cp.ingredients || [],
        steps: cp.steps || [],
        nutrition: cp.nutrition || null,
        tags: cp.tags || []
      },
      reactions: {},
      likesCount: Number(cp.likesCount) || 0,
      commentsCount: 0,
      createdAtMs: Number(cp.createdAtMs) || Date.now(),
      expiresAtMs: 0
    });
  });
  return merged;
}

let __feedRemoteLimit = 25;
let __feedLoadingMore = false;
let __feedLegacyMigratedOnce = false;

function subscribeUnifiedFeed(viewerUid, isAdmin) {
  if (__feedUnsub) {
    try { __feedUnsub(); } catch (_) {}
    __feedUnsub = null;
  }
  if (!window.FireRecipeCloud?.subscribeFeedPosts) return;
  __feedUnsub = window.FireRecipeCloud.subscribeFeedPosts(
    { viewerUid, isAdmin, limitCount: __feedRemoteLimit },
    (posts) => {
      __feedPosts = posts;
      __feedLoadingMore = false;
      saveFeedCache(posts);
      renderFeedList();
      document.getElementById("feed-loading-pill")?.classList.add("hidden");
    },
    (err) => {
      __feedLoadingMore = false;
      document.getElementById("feed-loading-pill")?.classList.add("hidden");
      const list = document.getElementById("feed-list");
      if (list && !getCombinedFeedItems().length) {
        list.innerHTML = `<div class="admin-empty-note">${escapeHtml(err || "Feed unlocks after publishing latest firestore.rules.")}</div>`;
      }
    }
  );
}

function syncFeedPanelUI() {
  const ready = Boolean(authState.user && isUserApproved());
  document.getElementById("feed-guest-gate")?.classList.toggle("hidden", ready);
  document.getElementById("feed-composer-form")?.classList.toggle("hidden", !ready);
  document.getElementById("feed-admin-purge-btn")?.classList.toggle("hidden", !(ready && authState.isAdmin));
  const av = document.getElementById("feed-composer-avatar");
  if (av && authState.user) {
    const init = (authState.user.displayName || "C").slice(0, 2).toUpperCase();
    av.outerHTML = authState.user.photoURL
      ? `<img id="feed-composer-avatar" class="wc-avatar" src="${escapeHtml(authState.user.photoURL)}" alt="" />`
      : `<span id="feed-composer-avatar" class="wc-avatar">${escapeHtml(init)}</span>`;
  }

  // Paint instantly from cache while Firestore refreshes in the background!
  loadFeedCache();

  // One-time silent Admin migration of legacy communityRecipes into unified feedPosts!
  const migKey = "fireRecipe_migratedCommToFeed_v38b";
  if (
    ready &&
    authState.isAdmin &&
    !__feedLegacyMigratedOnce &&
    !localStorage.getItem(migKey) &&
    window.FireRecipeCloud?.migrateLegacyCommunityToFeed
  ) {
    __feedLegacyMigratedOnce = true;
    window.FireRecipeCloud.migrateLegacyCommunityToFeed(authState.user)
      .then((res) => {
        localStorage.setItem(migKey, "1");
        if (res?.migrated > 0) {
          showToast(`Migrated ${res.migrated} legacy recipe(s) to unified Feed!`);
        }
      })
      .catch(() => {});
  }

  // Only load legacy communityRecipes once as a safety fallback if Feed has zero recipe posts yet
  const hasMigratedRecipePost = __feedPosts.some((p) => Boolean(p.recipe?.title));
  if (!hasMigratedRecipePost && !communityState.loadedOnce && typeof loadCommunityFeed === "function") {
    loadCommunityFeed({ reset: true }).then(() => renderFeedList()).catch(() => {});
  }

  const subKey = `${authState.user?.uid || "guest"}:${authState.isAdmin ? "1" : "0"}:${ready ? "1" : "0"}`;
  if (!__feedUnsub || __feedSubscribedKey !== subKey) {
    __feedSubscribedKey = subKey;
    subscribeUnifiedFeed(ready ? authState.user.uid : "", ready && authState.isAdmin);
  }
  renderFeedList();
}

function getFilteredFeedPosts() {
  const q = (document.getElementById("feed-search-input")?.value || "").trim().toLowerCase();
  let arr = getCombinedFeedItems().filter((p) => {
    if (__feedRecipeOnly && !p.recipe) return false;
    if (!q) return true;
    return `${p.text} ${p.authorName} ${p.recipe?.title || ""} ${trDish(p.recipe?.title || "")}`.toLowerCase().includes(q);
  });
  const countLikes = (p) =>
    p.isLegacyCommunity
      ? Number(p.likesCount) || 0
      : Object.values(p.reactions || {}).reduce((s, list) => s + (Array.isArray(list) ? list.length : 0), 0);
  if (__feedSort === "oldest") arr.sort((a, b) => a.createdAtMs - b.createdAtMs);
  else if (__feedSort === "popular") arr.sort((a, b) => countLikes(b) - countLikes(a));
  else arr.sort((a, b) => b.createdAtMs - a.createdAtMs);
  return arr;
}

function formatTtlLeft(expiresAtMs) {
  if (!expiresAtMs) return "72h";
  const hrs = Math.max(1, Math.ceil((expiresAtMs - Date.now()) / 3600000));
  return hrs >= 24 ? `${Math.ceil(hrs / 24)}d left` : `${hrs}h left`;
}

function renderFeedList() {
  const el = document.getElementById("feed-list");
  const note = document.getElementById("feed-status-note");
  const loadMoreWrap = document.getElementById("feed-load-more-wrap");
  if (!el) return;
  el.classList.toggle("is-compact", __feedCompact);
  const allPosts = getFilteredFeedPosts();
  if (note) note.textContent = `${allPosts.length} post${allPosts.length === 1 ? "" : "s"}`;
  if (!allPosts.length) {
    el.innerHTML = `<div class="admin-empty-note">${__feedRecipeOnly ? "No recipe posts match your filter yet." : "No posts yet. Share what you’re cooking today!"}</div>`;
    loadMoreWrap?.classList.add("hidden");
    return;
  }
  const posts = allPosts.slice(0, __feedRenderLimit);
  loadMoreWrap?.classList.toggle("hidden", allPosts.length <= __feedRenderLimit);
  const myUid = authState.user?.uid || "";
  el.innerHTML = posts
    .map((p) => {
      // Both Post Owner AND Admin can delete ANY post (including legacy Community dishes!)
      const canDel = Boolean(authState.isAdmin || (myUid && myUid === p.uid));
      const privLabel = p.privacy === "friends" ? "Friends" : p.privacy === "custom" ? "Selected" : "Public";
      const privPill = `<span class="feed-privacy-badge" title="Audience: ${privLabel}">${privLabel}</span>`;
      const lifePill = p.isPermanent || p.recipe
        ? `<span class="feed-ttl-pill feed-recipe-pill">Recipe</span>`
        : `<span class="feed-ttl-pill">${escapeHtml(formatTtlLeft(p.expiresAtMs))}</span>`;
      const recipeHtml = p.recipe
        ? `
          <button type="button" class="feed-recipe-card" data-open-feed-recipe="${escapeHtml(p.id)}">
            <img src="${escapeHtml(p.recipe.photo || DEFAULT_COVER)}" alt="${escapeHtml(p.recipe.title)}" decoding="async" loading="lazy" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
            <div class="feed-recipe-card-body">
              <strong>${escapeHtml(trDish(p.recipe.title))}</strong>
              <small>${escapeHtml(p.recipe.category || "Dish")} • ${(Number(p.recipe.prepMinutes) || 0) + (Number(p.recipe.cookMinutes) || 0)}m • ${p.recipe.servings || 2} servings</small>
              <small style="color:var(--accent-terracotta);font-weight:700;">Open Recipe →</small>
            </div>
          </button>
        `
        : "";
      const reacts = p.isLegacyCommunity
        ? `<span class="feed-privacy-badge">❤️ ${p.likesCount || 0}</span>`
        : FEED_EMOJIS.map((em) => {
            const users = Array.isArray(p.reactions?.[em]) ? p.reactions[em] : [];
            const active = myUid && users.includes(myUid);
            return `<button type="button" class="wc-react-btn ${active ? "is-active" : ""}" data-feed-react="${escapeHtml(em)}" data-feed-id="${escapeHtml(p.id)}">${em}${users.length ? ` <span>${users.length}</span>` : ""}</button>`;
          }).join("");
      return `
        <article class="feed-card liquid-glass" data-feed-card="${escapeHtml(p.id)}">
          <div class="feed-card-head">
            <button type="button" class="wc-avatar-btn" data-open-chef-uid="${escapeHtml(p.uid)}" data-open-chef-name="${escapeHtml(p.authorName)}" data-open-chef-photo="${escapeHtml(p.authorPhotoURL || "")}">${renderAvatarSmall(p.authorName, p.authorPhotoURL)}</button>
            <div class="feed-card-author">
              <button type="button" class="wc-author-btn" data-open-chef-uid="${escapeHtml(p.uid)}" data-open-chef-name="${escapeHtml(p.authorName)}" data-open-chef-photo="${escapeHtml(p.authorPhotoURL || "")}">${escapeHtml(p.authorName)}</button>
              <span class="feed-card-meta">${escapeHtml(formatRelativeTimeShort(p.createdAtMs))} ${privPill}</span>
            </div>
            ${lifePill}
          </div>
          ${p.text ? `<p class="feed-card-text">${escapeHtml(p.text)}</p>` : ""}
          ${p.imageDataUrl ? `<img class="feed-card-img" src="${escapeHtml(p.imageDataUrl)}" data-lightbox-src="${escapeHtml(p.imageDataUrl)}" alt="Post photo" decoding="async" loading="lazy" />` : ""}
          ${recipeHtml}
          <div class="feed-card-actions">
            <div class="feed-react-bar">${reacts}</div>
            <div class="setting-inline-actions">
              ${!p.isLegacyCommunity ? `<button type="button" class="glass-btn glass-btn-sm" data-feed-comments="${escapeHtml(p.id)}">💬 ${p.commentsCount || 0}</button>` : ""}
              ${canDel ? `<button type="button" class="feed-del-btn" data-feed-del="${escapeHtml(p.id)}" title="Delete post">${ICONS.trash}<span>Delete</span></button>` : ""}
            </div>
          </div>
          ${!p.isLegacyCommunity ? `<div class="feed-comments-drawer hidden" id="feed-comments-${escapeHtml(p.id)}"></div>` : ""}
        </article>
      `;
    })
    .join("");
}

function downloadFeedPostPng(post) {
  if (!post) return;
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 1080;
  const ctx = c.getContext("2d");
  const bg = ctx.createLinearGradient(0, 0, 0, c.height);
  bg.addColorStop(0, "#1c0b06");
  bg.addColorStop(1, "#2a0e05");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#f95c1e";
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
  ctx.fillStyle = "#ffaa44";
  ctx.font = "bold 38px Georgia, serif";
  ctx.fillText("FireRecipe Feed", 50, 78);
  ctx.fillStyle = "#ffdcc2";
  ctx.font = "600 22px -apple-system, sans-serif";
  ctx.fillText(`${post.authorName} • ${new Date(post.createdAtMs).toLocaleDateString()}`, 50, 114);
  const finish = () => {
    ctx.fillStyle = "#fff4ea";
    ctx.font = "500 26px -apple-system, sans-serif";
    ctx.fillText(String(post.text || "").slice(0, 62), 50, post.imageDataUrl ? 960 : 520);
    const a = document.createElement("a");
    a.download = `firerecipe-post-${Date.now()}.png`;
    a.href = c.toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast("Saved post PNG to your device!");
  };
  if (post.imageDataUrl && post.imageDataUrl.startsWith("data:image/")) {
    const im = new Image();
    im.onload = () => {
      const px = 50, py = 148, pw = 800, ph = 750;
      const sc = Math.max(pw / im.width, ph / im.height);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 16);
      ctx.clip();
      ctx.drawImage(im, px + (pw - im.width * sc) / 2, py + (ph - im.height * sc) / 2, im.width * sc, im.height * sc);
      ctx.restore();
      finish();
    };
    im.src = post.imageDataUrl;
  } else {
    finish();
  }
}

// Worldwide Dish of the Day Banner & Chef Card Favorite Dish Picker (v35)
window.__selectedFavDish = window.__selectedFavDish || null;

function syncFavDishTriggerUI() {
  const lbl = document.getElementById("favdish-picker-label");
  if (!lbl) return;
  if (window.__selectedFavDish?.title) {
    lbl.textContent = trDish(window.__selectedFavDish.title);
  } else {
    lbl.textContent = "Pick favorite dish...";
  }
}

function populateDotdAndFavDishPickers() {
  const dishes = [...(state.recipes || [])];
  if (typeof FIRE_CLASSICS !== "undefined") {
    FIRE_CLASSICS.forEach((fc) => {
      if (!dishes.some((d) => d.title?.toLowerCase() === fc.strMeal?.toLowerCase())) {
        dishes.push({ id: fc.id || fc.strMeal, title: fc.strMeal, category: fc.strCategory || "Dinner", photo: fc.strMealThumb || "" });
      }
    });
  }
  const dotdSel = document.getElementById("wc-dotd-select");
  if (dotdSel) {
    dotdSel.innerHTML = `<option value="">— No Dish of the Day —</option>` + dishes.map((d) => `<option value="${escapeHtml(d.id || d.title)}">${escapeHtml(d.title)}</option>`).join("");
    if (remoteAppConfig.dishOfTheDay?.recipeId) dotdSel.value = remoteAppConfig.dishOfTheDay.recipeId;
  }
  const me = __socialState.profiles.find((p) => p.uid === authState.user?.uid);
  if (me?.favoriteDish?.title) {
    window.__selectedFavDish = me.favoriteDish;
  }
  if (me && typeof me.slogan === "string") {
    const slogInp = document.getElementById("user-card-slogan-input");
    if (slogInp && !slogInp.value) slogInp.value = me.slogan;
  }
  if (me && typeof me.moodEmoji === "string" && !__selectedMoodEmoji) {
    __selectedMoodEmoji = me.moodEmoji;
    document.querySelectorAll(".mood-chip").forEach((c) => c.classList.toggle("active", (c.dataset.moodEmoji || "") === __selectedMoodEmoji));
    const badge = document.getElementById("settings-card-preview-mood");
    if (badge) badge.textContent = __selectedMoodEmoji;
  }
  syncFavDishTriggerUI();
}

function renderFavDishPickerResults() {
  const listEl = document.getElementById("favdish-results-list");
  if (!listEl) return;
  const q = (document.getElementById("favdish-search-input")?.value || "").trim().toLowerCase();
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const qNorm = norm(q);
  const seen = new Set();
  const items = [];
  const pushItem = (obj) => {
    const key = String(obj.title || "").trim().toLowerCase();
    if (!key || seen.has(key)) return;
    if (qNorm) {
      const hay = norm(`${obj.title} ${trDish(obj.title)} ${obj.category || ""} ${obj.area || ""}`);
      if (!hay.includes(qNorm)) return;
    }
    seen.add(key);
    items.push(obj);
  };
  (state.recipes || []).forEach((r) =>
    pushItem({ recipeId: r.id, title: r.title, category: r.category || "Dish", photo: r.photo || DEFAULT_COVER, source: "saved", badge: "Saved" })
  );
  if (typeof FIRE_CLASSICS !== "undefined") {
    FIRE_CLASSICS.forEach((fc) =>
      pushItem({ recipeId: fc.id || fc.strMeal, title: fc.strMeal, category: fc.strCategory || "Dinner", area: fc.strArea || "", photo: fc.strMealThumb || DEFAULT_COVER, source: "classic", badge: "Classic" })
    );
  }
  if (typeof wikiState !== "undefined" && Array.isArray(wikiState.catalog)) {
    for (let i = 0; i < wikiState.catalog.length && items.length < 60; i++) {
      const w = wikiState.catalog[i];
      pushItem({ recipeId: w.id || w.idMeal || w.strMeal, title: w.strMeal, category: w.strCategory || "Dish", area: w.strArea || "", photo: w.strMealThumb || DEFAULT_COVER, source: "wiki", badge: "Wiki" });
    }
  }
  const sliced = items.slice(0, 40);
  if (!sliced.length) {
    listEl.innerHTML = `<div class="admin-empty-note">No matching dishes found. Try another keyword!</div>`;
    return;
  }
  listEl.innerHTML = sliced
    .map(
      (it, idx) => `
      <button type="button" class="favdish-result-row" data-favpick-idx="${idx}">
        <img class="favdish-result-thumb" src="${escapeHtml(it.photo || DEFAULT_COVER)}" alt="" onerror="this.onerror=null;this.src='assets/default-dish.svg';" />
        <div class="favdish-result-meta">
          <strong>${escapeHtml(trDish(it.title))}</strong>
          <small>${escapeHtml(it.category)}${it.area ? ` • ${escapeHtml(it.area)}` : ""}</small>
        </div>
        <span class="favdish-source-badge">${escapeHtml(it.badge)}</span>
      </button>
    `
    )
    .join("");
  listEl.__items = sliced;
}

async function openFavDishPickerModal(mode = "favdish") {
  __favPickerMode = mode;
  const modal = document.getElementById("favdish-picker-modal");
  const titleEl = document.getElementById("favdish-picker-title");
  if (!modal) return;
  if (titleEl) titleEl.textContent = mode === "feed" ? "Attach Dish Recipe" : "Pick Favorite Dish";
  modal.classList.remove("hidden");
  const inp = document.getElementById("favdish-search-input");
  if (inp) {
    inp.value = "";
    setTimeout(() => inp.focus(), 60);
  }
  renderFavDishPickerResults();
  if (typeof ensureWikiCatalogLoaded === "function") {
    await ensureWikiCatalogLoaded();
    renderFavDishPickerResults();
  }
}

function closeFavDishPickerModal() {
  document.getElementById("favdish-picker-modal")?.classList.add("hidden");
}

const __origSyncAnnV34 = syncScheduledAnnouncementUI;
syncScheduledAnnouncementUI = function () {
  __origSyncAnnV34();
  const dotd = remoteAppConfig.dishOfTheDay;
  const topBar = document.getElementById("global-announcement-bar");
  const topTxt = document.getElementById("global-announcement-text");
  const openBtn = document.getElementById("dotd-open-btn");
  if (dotd?.title && topBar && topTxt) {
    topTxt.textContent = `Dish of the Day: ${trDish(dotd.title)}`;
    topBar.classList.remove("hidden");
    openBtn?.classList.remove("hidden");
  } else {
    openBtn?.classList.add("hidden");
  }
};

// Re-render Wiki grid cleanly whenever FireRecipeI18n completes a Vietnamese batch!
if (window.FireRecipeI18n?.setOnTranslated) {
  window.FireRecipeI18n.setOnTranslated(() => {
    renderRecipeGrid();
    if (window.__exploreSubTab === "wiki" && state.activeCategory === "Community") renderWikiGrid();
    if (state.openRecipeId) renderRecipeModal();
  });
}

// Start Friend summary watcher whenever user logs in
const __origUpdateAcctV34 = updateAccountUI;
updateAccountUI = function () {
  __origUpdateAcctV34();
  if (authState.user?.uid && isUserApproved()) {
    startFriendChatSummaryWatcher();
    populateDotdAndFavDishPickers();
  } else if (__fcSummaryUnsub) {
    __fcSummaryUnsub();
    __fcSummaryUnsub = null;
    __fcUnreadMap = {};
    __fcInitialSummariesDone = false;
    updateCombinedChatBadges();
  }
};

// Wire all V34 Events
(function setupV34Events() {
  // Feed composer & controls
  document.getElementById("feed-guest-signin-btn")?.addEventListener("click", openAuthModal);
  document.getElementById("feed-take-photo-btn")?.addEventListener("click", () => document.getElementById("feed-camera-input")?.click());
  document.getElementById("feed-choose-photo-btn")?.addEventListener("click", () => document.getElementById("feed-gallery-input")?.click());
  const onFeedFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      __feedPendingPhoto = await compressChatImage(file);
      const img = document.getElementById("feed-photo-preview-img");
      if (img) img.src = __feedPendingPhoto;
      document.getElementById("feed-photo-preview-bar")?.classList.remove("hidden");
    } catch (err) {
      showToast(err.message || "Could not load photo.");
    } finally {
      e.target.value = "";
    }
  };
  document.getElementById("feed-camera-input")?.addEventListener("change", onFeedFile);
  document.getElementById("feed-gallery-input")?.addEventListener("change", onFeedFile);
  document.getElementById("feed-photo-remove-btn")?.addEventListener("click", () => {
    __feedPendingPhoto = "";
    document.getElementById("feed-photo-preview-bar")?.classList.add("hidden");
  });
  document.getElementById("feed-recipe-remove-btn")?.addEventListener("click", () => setFeedAttachedRecipe(null));
  document.getElementById("feed-attach-recipe-btn")?.addEventListener("click", () => openFavDishPickerModal("feed"));

  // Feed Privacy Dropdown (Public | Friends | Select People)
  const closeFeedPrivacyMenu = () => {
    document.getElementById("feed-privacy-menu")?.classList.add("hidden");
    document.getElementById("feed-privacy-btn")?.setAttribute("aria-expanded", "false");
  };
  document.getElementById("feed-privacy-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const menu = document.getElementById("feed-privacy-menu");
    if (!menu) return;
    const isHidden = menu.classList.toggle("hidden");
    e.currentTarget.setAttribute("aria-expanded", String(!isHidden));
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#feed-privacy-wrap")) closeFeedPrivacyMenu();
  });
  const renderFeedAudienceList = () => {
    const listEl = document.getElementById("feed-audience-list");
    if (!listEl) return;
    const q = (document.getElementById("feed-audience-search-input")?.value || "").trim().toLowerCase();
    const myUid = authState.user?.uid || "";
    const chefs = (__socialState.profiles || []).filter((p) => {
      if (!p.uid || p.uid === myUid) return false;
      if (!q) return true;
      return String(p.displayName || "").toLowerCase().includes(q);
    });
    if (!chefs.length) {
      listEl.innerHTML = `<div class="admin-empty-note">No chefs found.</div>`;
      return;
    }
    listEl.innerHTML = chefs
      .map(
        (c) => `
        <label class="feed-audience-row">
          <input type="checkbox" data-aud-uid="${escapeHtml(c.uid)}" ${__feedAllowedUids.includes(c.uid) ? "checked" : ""} />
          ${renderAvatarSmall(c.displayName || "Chef", c.photoURL || "")}
          <strong>${escapeHtml(c.displayName || "Chef")}</strong>
        </label>
      `
      )
      .join("");
  };
  document.getElementById("feed-privacy-menu")?.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-feed-privacy]");
    if (!opt) return;
    const mode = opt.dataset.feedPrivacy;
    closeFeedPrivacyMenu();
    if (mode === "friends") {
      __feedAllowedUids = Array.isArray(__socialState.friends) ? __socialState.friends.map((f) => f.uid || f).filter((u) => typeof u === "string") : [];
      setFeedPrivacyUI("friends");
    } else if (mode === "custom") {
      setFeedPrivacyUI("custom");
      renderFeedAudienceList();
      document.getElementById("feed-audience-modal")?.classList.remove("hidden");
    } else {
      __feedAllowedUids = [];
      setFeedPrivacyUI("public");
    }
  });
  document.getElementById("feed-audience-search-input")?.addEventListener("input", renderFeedAudienceList);
  document.getElementById("feed-audience-list")?.addEventListener("change", (e) => {
    const cb = e.target.closest("[data-aud-uid]");
    if (!cb) return;
    const uid = cb.dataset.audUid;
    if (cb.checked && !__feedAllowedUids.includes(uid)) __feedAllowedUids.push(uid);
    if (!cb.checked) __feedAllowedUids = __feedAllowedUids.filter((x) => x !== uid);
    setFeedPrivacyUI("custom");
  });
  document.getElementById("close-feed-audience-btn")?.addEventListener("click", () => {
    document.getElementById("feed-audience-modal")?.classList.add("hidden");
  });
  document.getElementById("feed-audience-done-btn")?.addEventListener("click", () => {
    document.getElementById("feed-audience-modal")?.classList.add("hidden");
    setFeedPrivacyUI("custom");
  });

  document.getElementById("feed-recipe-only-btn")?.addEventListener("click", (e) => {
    __feedRecipeOnly = !__feedRecipeOnly;
    e.currentTarget.setAttribute("aria-pressed", String(__feedRecipeOnly));
    renderFeedList();
  });

  // Auto-growing 1-line Feed composer textarea!
  const feedComposerTa = document.getElementById("feed-composer-text");
  const resetFeedTaHeight = () => {
    if (!feedComposerTa) return;
    feedComposerTa.style.height = "auto";
    feedComposerTa.style.height = `${Math.min(140, Math.max(38, feedComposerTa.scrollHeight))}px`;
  };
  feedComposerTa?.addEventListener("input", resetFeedTaHeight);

  document.getElementById("feed-composer-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ta = document.getElementById("feed-composer-text");
    const text = ta?.value.trim() || "";
    if (!text && !__feedPendingPhoto && !__feedAttachedRecipe) {
      showToast("Write something, attach a photo, or attach a recipe!");
      return;
    }
    try {
      let allowed = [];
      if (__feedPrivacy === "friends") {
        allowed = Array.isArray(__socialState.friends) ? __socialState.friends.map((f) => f.uid || f).filter((u) => typeof u === "string") : [];
      } else if (__feedPrivacy === "custom") {
        allowed = [...__feedAllowedUids];
      }
      await window.FireRecipeCloud.createFeedPost(authState.user, {
        text,
        imageDataUrl: __feedPendingPhoto,
        privacy: __feedPrivacy,
        allowedUids: allowed,
        recipe: __feedAttachedRecipe
      });
      if (ta) {
        ta.value = "";
        ta.style.height = "38px";
      }
      __feedPendingPhoto = "";
      setFeedAttachedRecipe(null);
      document.getElementById("feed-photo-preview-bar")?.classList.add("hidden");
      showToast(__feedAttachedRecipe ? "Recipe post published!" : "Posted to Feed!");
    } catch (err) {
      showToast(err?.message || "Could not post right now.");
    }
  });
  document.getElementById("feed-toolbar-toggle-btn")?.addEventListener("click", (e) => {
    const drawer = document.getElementById("feed-filter-drawer");
    if (!drawer) return;
    const isHidden = drawer.classList.toggle("hidden");
    e.currentTarget.setAttribute("aria-expanded", String(!isHidden));
    if (!isHidden) {
      setTimeout(() => document.getElementById("feed-search-input")?.focus(), 50);
    }
  });
  document.getElementById("feed-search-input")?.addEventListener("input", renderFeedList);
  document.getElementById("feed-layout-toggle-btn")?.addEventListener("click", (e) => {
    __feedCompact = !__feedCompact;
    e.currentTarget.textContent = __feedCompact ? "Cards" : "Compact";
    renderFeedList();
  });
  document.querySelectorAll("[data-feed-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      __feedSort = btn.dataset.feedSort;
      document.querySelectorAll("[data-feed-sort]").forEach((b) => {
        const act = b === btn;
        b.classList.toggle("active", act);
        b.setAttribute("aria-selected", String(act));
      });
      renderFeedList();
    });
  });
  document.getElementById("feed-admin-purge-btn")?.addEventListener("click", async () => {
    if (!confirm("Purge expired 72h+ feed posts?")) return;
    const res = await window.FireRecipeCloud.purgeExpiredFeedPosts({ onlyExpired: true });
    showToast(`Purged ${res.deleted} expired feed post(s).`);
  });

  // Close Feed Filter popover on outside click
  document.addEventListener("click", (e) => {
    const drawer = document.getElementById("feed-filter-drawer");
    if (drawer && !drawer.classList.contains("hidden") && !e.target.closest("#feed-mini-bar-wrap")) {
      drawer.classList.add("hidden");
      document.getElementById("feed-toolbar-toggle-btn")?.setAttribute("aria-expanded", "false");
    }
  });

  // Infinite Scroll Sentinel (auto-loads older Feed posts with smooth spinner pill!)
  const feedSentinel = document.getElementById("feed-scroll-sentinel");
  if (feedSentinel && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((en) => en.isIntersecting)) return;
        if (state.activeCategory !== "Community" || window.__exploreSubTab !== "feed") return;
        const all = getFilteredFeedPosts();
        const loadingPill = document.getElementById("feed-loading-pill");
        if (all.length > __feedRenderLimit) {
          loadingPill?.classList.remove("hidden");
          setTimeout(() => {
            __feedRenderLimit += 15;
            renderFeedList();
            loadingPill?.classList.add("hidden");
          }, 260);
        } else if (!__feedLoadingMore && __feedPosts.length >= __feedRemoteLimit && __feedRemoteLimit < 120) {
          __feedLoadingMore = true;
          loadingPill?.classList.remove("hidden");
          __feedRemoteLimit = Math.min(120, __feedRemoteLimit + 25);
          const ready = Boolean(authState.user && isUserApproved());
          subscribeUnifiedFeed(ready ? authState.user.uid : "", ready && authState.isAdmin);
        }
      },
      { rootMargin: "140px" }
    );
    io.observe(feedSentinel);
  }

  // Facebook-style iOS & Android Pull-to-Refresh (ONLY on main pages, NEVER inside modals/drawers!)
  (function setupPullToRefresh() {
    const indicator = document.getElementById("ptr-indicator");
    if (!indicator) return;
    let startY = 0;
    let pulling = false;
    let currentDist = 0;
    const isAnyOverlayOpen = () => {
      if (document.body.style.overflow === "hidden") return true;
      const ids = [
        "recipe-modal",
        "editor-modal",
        "settings-modal",
        "auth-modal",
        "admin-modal",
        "cook-mode-overlay",
        "worldchat-popover",
        "chat-image-lightbox",
        "mobile-search-popover",
        "favdish-picker-modal",
        "feed-audience-modal"
      ];
      return ids.some((id) => {
        const el = document.getElementById(id);
        return el && !el.classList.contains("hidden");
      });
    };

    window.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || window.scrollY > 2 || isAnyOverlayOpen()) {
          pulling = false;
          return;
        }
        startY = e.touches[0].clientY;
        currentDist = 0;
        pulling = true;
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      (e) => {
        if (!pulling || e.touches.length !== 1 || window.scrollY > 2 || isAnyOverlayOpen()) return;
        const dy = e.touches[0].clientY - startY;
        if (dy <= 6) {
          currentDist = 0;
          indicator.classList.add("hidden");
          return;
        }
        currentDist = Math.min(96, dy * 0.55);
        indicator.classList.remove("hidden", "is-refreshing");
        indicator.style.transform = `translate(-50%, ${currentDist - 60}px)`;
      },
      { passive: true }
    );

    window.addEventListener(
      "touchend",
      () => {
        if (!pulling) return;
        pulling = false;
        if (currentDist >= 46) {
          indicator.classList.add("is-refreshing");
          setTimeout(() => {
            window.location.reload();
          }, 420);
        } else {
          indicator.style.transform = "translate(-50%, -64px)";
          setTimeout(() => indicator.classList.add("hidden"), 200);
        }
        currentDist = 0;
      },
      { passive: true }
    );
  })();

  // Sync Account dock dot with header dot
  const _origSyncHeaderDot = typeof updateAccountUI === "function" ? updateAccountUI : null;
  if (_origSyncHeaderDot) {
    updateAccountUI = function () {
      _origSyncHeaderDot();
      const hdrDot = document.getElementById("settings-account-dot");
      const dockDot = document.getElementById("dock-account-dot");
      if (dockDot) {
        const show = Boolean(authState.user);
        dockDot.classList.toggle("hidden", !show);
        if (hdrDot) dockDot.className = `account-dot ${hdrDot.classList.contains("is-admin") ? "is-admin" : ""} ${show ? "" : "hidden"}`;
      }
    };
  }

  document.getElementById("feed-load-more-btn")?.addEventListener("click", () => {
    __feedRenderLimit += 15;
    renderFeedList();
  });

  // Feed card actions (open recipe card, reactions, comments drawer, delete, lightbox)
  document.getElementById("feed-list")?.addEventListener("click", async (e) => {
    const recBtn = e.target.closest("[data-open-feed-recipe]");
    if (recBtn) {
      const pid = recBtn.dataset.openFeedRecipe;
      const item = getCombinedFeedItems().find((x) => x.id === pid);
      if (!item) return;
      if (item.isLegacyCommunity && item.legacyPost) {
        openRecipeModal(null, { communityPost: item.legacyPost });
        return;
      }
      if (item.recipe) {
        const local = state.recipes.find((r) => r.id === item.recipe.id);
        if (local) { openRecipeModal(local.id); return; }
        if (typeof openWikiDishPreview === "function") {
          openWikiDishPreview({
            strMeal: item.recipe.title,
            strCategory: item.recipe.category || "Dinner",
            strMealThumb: item.recipe.photo || DEFAULT_COVER,
            strArea: (item.recipe.tags && item.recipe.tags[0]) || "Community",
            prepMinutes: item.recipe.prepMinutes || 0,
            cookMinutes: item.recipe.cookMinutes || 0,
            servings: item.recipe.servings || 2,
            ingredients: item.recipe.ingredients || [],
            steps: item.recipe.steps || [],
            nutrition: item.recipe.nutrition || null
          });
        }
      }
      return;
    }
    const lbImg = e.target.closest("[data-lightbox-src]");
    if (lbImg) { openChatLightbox(lbImg.dataset.lightboxSrc); return; }
    const reactBtn = e.target.closest("[data-feed-react]");
    if (reactBtn) {
      if (!requireRegisteredAccount("react to Feed posts")) return;
      await window.FireRecipeCloud.toggleFeedReaction(reactBtn.dataset.feedId, reactBtn.dataset.feedReact, authState.user.uid).catch(() => {});
      return;
    }
    const delBtn = e.target.closest("[data-feed-del]");
    if (delBtn) {
      const pid = delBtn.dataset.feedDel;
      const item = getCombinedFeedItems().find((x) => x.id === pid);
      if (!confirm("Delete this post?")) return;
      try {
        if (item?.isLegacyCommunity && item.legacyPost?.id) {
          await window.FireRecipeCloud.deleteCommunityPost(item.legacyPost.id);
          communityState.posts = (communityState.posts || []).filter((c) => c.id !== item.legacyPost.id);
          renderFeedList();
        } else {
          await window.FireRecipeCloud.deleteFeedPost(pid);
        }
        showToast("Post deleted.");
      } catch (err) {
        showToast(formatCommunityError(err));
      }
      return;
    }
    const cmtBtn = e.target.closest("[data-feed-comments]");
    if (cmtBtn) {
      const pid = cmtBtn.dataset.feedComments;
      const drawer = document.getElementById(`feed-comments-${pid}`);
      if (!drawer) return;
      drawer.classList.toggle("hidden");
      if (!drawer.classList.contains("hidden")) {
        drawer.innerHTML = `<div class="admin-empty-note">Loading comments...</div>`;
        const comments = await window.FireRecipeCloud.fetchFeedComments(pid).catch(() => []);
        const myUid = authState.user?.uid || "";
        drawer.innerHTML =
          comments
            .map(
              (c) => `<div class="feed-comment-row"><strong>${escapeHtml(c.authorName)}:</strong> <span style="flex:1">${escapeHtml(c.text)}</span>${myUid === c.uid || authState.isAdmin ? `<button type="button" class="wc-del-icon-btn" data-cmt-del="${escapeHtml(c.id)}" data-cmt-post="${escapeHtml(pid)}">×</button>` : ""}</div>`
            )
            .join("") +
          `<form class="feed-comment-form" data-cmt-form="${escapeHtml(pid)}"><input type="text" class="glass-input" maxlength="400" placeholder="Write a comment..." /><button type="submit" class="glass-btn glass-btn-accent glass-btn-sm">Send</button></form>`;
      }
      return;
    }
    const delCmt = e.target.closest("[data-cmt-del]");
    if (delCmt) {
      await window.FireRecipeCloud.deleteFeedComment(delCmt.dataset.cmtPost, delCmt.dataset.cmtDel).catch(() => {});
      delCmt.closest(".feed-comment-row")?.remove();
    }
  });
  document.getElementById("feed-list")?.addEventListener("submit", async (e) => {
    const form = e.target.closest("[data-cmt-form]");
    if (!form || !authState.user) return;
    e.preventDefault();
    const pid = form.dataset.cmtForm;
    const inp = form.querySelector("input");
    const txt = inp?.value.trim();
    if (!txt) return;
    await window.FireRecipeCloud.addFeedComment(authState.user, pid, txt).catch(() => {});
    inp.value = "";
    const row = document.createElement("div");
    row.className = "feed-comment-row";
    row.innerHTML = `<strong>${escapeHtml(authState.user.displayName || "Chef")}:</strong> <span style="flex:1">${escapeHtml(txt)}</span>`;
    form.parentNode.insertBefore(row, form);
  });

  // Dish of the Day Worldwide Broadcast inside Worldchat Pin Form
  document.getElementById("wc-admin-pin-toggle")?.addEventListener("click", populateDotdAndFavDishPickers);
  document.getElementById("wc-admin-pin-form")?.addEventListener("submit", async () => {
    const val = document.getElementById("wc-dotd-select")?.value || "";
    const allDishes = [...(state.recipes || [])];
    if (typeof FIRE_CLASSICS !== "undefined") {
      FIRE_CLASSICS.forEach((fc) => allDishes.push({ id: fc.id || fc.strMeal, title: fc.strMeal, category: fc.strCategory || "Dinner", photo: fc.strMealThumb || "" }));
    }
    const chosen = allDishes.find((d) => String(d.id || d.title) === val);
    const dotd = chosen ? { recipeId: String(chosen.id || chosen.title), title: chosen.title, category: chosen.category || "Dinner", photo: chosen.photo || "" } : null;
    await window.FireRecipeCloud.updateAppConfig({ dishOfTheDay: dotd }).catch(() => {});
    applyGlobalAppConfig({ dishOfTheDay: dotd });
  });
  document.getElementById("wc-clear-pin-btn")?.addEventListener("click", async () => {
    await window.FireRecipeCloud.updateAppConfig({ dishOfTheDay: null }).catch(() => {});
    applyGlobalAppConfig({ dishOfTheDay: null });
  });
  document.getElementById("dotd-open-btn")?.addEventListener("click", async () => {
    const dotd = remoteAppConfig.dishOfTheDay;
    if (!dotd?.title) return;
    const local = state.recipes.find((r) => r.id === dotd.recipeId || r.title?.toLowerCase() === dotd.title.toLowerCase());
    if (local) { openRecipeModal(local.id); return; }
    await ensureWikiCatalogLoaded();
    const hit = wikiState.catalog.find((w) => w.strMeal?.toLowerCase() === dotd.title.toLowerCase());
    if (hit && typeof openWikiDishPreview === "function") openWikiDishPreview(hit);
    else showToast(`Dish of the Day: ${dotd.title}`);
  });

  // Chef User Card Editor (Settings) + Searchable Favorite Dish Picker (v35)
  document.getElementById("settings-btn")?.addEventListener("click", () => setTimeout(populateDotdAndFavDishPickers, 80));
  document.getElementById("open-favdish-picker-btn")?.addEventListener("click", () => openFavDishPickerModal("favdish"));
  document.getElementById("close-favdish-picker-btn")?.addEventListener("click", closeFavDishPickerModal);
  document.getElementById("favdish-search-input")?.addEventListener("input", renderFavDishPickerResults);
  document.getElementById("favdish-clear-btn")?.addEventListener("click", () => {
    if (__favPickerMode === "feed") {
      setFeedAttachedRecipe(null);
    } else {
      window.__selectedFavDish = null;
      syncFavDishTriggerUI();
    }
    closeFavDishPickerModal();
  });
  document.getElementById("favdish-results-list")?.addEventListener("click", (e) => {
    const row = e.target.closest("[data-favpick-idx]");
    const listEl = document.getElementById("favdish-results-list");
    if (!row || !listEl?.__items) return;
    const chosen = listEl.__items[Number(row.dataset.favpickIdx)];
    if (!chosen) return;
    if (__favPickerMode === "feed") {
      const fullLocal = state.recipes.find((r) => r.id === chosen.recipeId);
      const fullClassic = !fullLocal && typeof FIRE_CLASSICS !== "undefined"
        ? FIRE_CLASSICS.find((fc) => (fc.id || fc.strMeal) === chosen.recipeId || fc.strMeal?.toLowerCase() === chosen.title?.toLowerCase())
        : null;
      const fullWiki = !fullLocal && !fullClassic && typeof wikiState !== "undefined"
        ? wikiState.catalog.find((w) => w.strMeal?.toLowerCase() === chosen.title?.toLowerCase())
        : null;
      const recObj = fullLocal
        ? fullLocal
        : fullClassic
        ? {
            id: fullClassic.id || fullClassic.strMeal,
            title: fullClassic.strMeal,
            category: fullClassic.strCategory || "Dinner",
            photo: fullClassic.strMealThumb || DEFAULT_COVER,
            prepMinutes: fullClassic.prepMinutes || 15,
            cookMinutes: fullClassic.cookMinutes || 20,
            servings: fullClassic.servings || 4,
            ingredients: fullClassic.ingredients || [],
            steps: fullClassic.steps || []
          }
        : fullWiki
        ? {
            id: fullWiki.id || fullWiki.strMeal,
            title: fullWiki.strMeal,
            category: fullWiki.strCategory || "Dinner",
            photo: fullWiki.strMealThumb || DEFAULT_COVER,
            prepMinutes: fullWiki.prepMinutes || 15,
            cookMinutes: fullWiki.cookMinutes || 20,
            servings: fullWiki.servings || 4,
            ingredients: fullWiki.ingredients || [],
            steps: fullWiki.steps || []
          }
        : {
            id: String(chosen.recipeId || chosen.title),
            title: chosen.title,
            category: chosen.category || "Dinner",
            photo: chosen.photo || DEFAULT_COVER,
            servings: 2,
            ingredients: [],
            steps: []
          };
      setFeedAttachedRecipe(recObj);
      closeFavDishPickerModal();
      return;
    }
    window.__selectedFavDish = {
      recipeId: String(chosen.recipeId || chosen.title),
      title: chosen.title,
      category: chosen.category || "Dinner",
      photo: chosen.photo || "",
      source: chosen.source || "wiki"
    };
    syncFavDishTriggerUI();
    closeFavDishPickerModal();
  });
  document.getElementById("favdish-picker-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "favdish-picker-modal") closeFavDishPickerModal();
  });
  document.getElementById("user-card-mood-row")?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-mood-emoji]");
    if (!chip) return;
    __selectedMoodEmoji = chip.dataset.moodEmoji || "";
    document.querySelectorAll(".mood-chip").forEach((c) => c.classList.toggle("active", c === chip));
    const badge = document.getElementById("settings-card-preview-mood");
    if (badge) badge.textContent = __selectedMoodEmoji;
  });
  document.getElementById("save-user-card-btn")?.addEventListener("click", async () => {
    if (!authState.user) return;
    const slogan = (document.getElementById("user-card-slogan-input")?.value || "").trim().slice(0, 40);
    const favoriteDish = window.__selectedFavDish || null;
    await window.FireRecipeCloud.upsertPublicProfile(authState.user.uid, {
      displayName: authState.user.displayName || "Chef",
      photoURL: authState.user.photoURL || "",
      slogan,
      moodEmoji: __selectedMoodEmoji,
      favoriteDish
    });
    showToast("Chef Card saved!");
  });

  // Clicking ANY friend/chef row opens their User Card; clicking Favorite Dish opens Wiki Preview!
  document.getElementById("chat-friends-panel")?.addEventListener("click", async (e) => {
    const favBtn = e.target.closest("[data-open-fav-title]");
    if (favBtn) {
      e.stopPropagation();
      const title = favBtn.dataset.openFavTitle;
      const rid = favBtn.dataset.openFavId;
      closeWorldChatPopover();
      const local = state.recipes.find((r) => r.id === rid || r.title?.toLowerCase() === title.toLowerCase());
      if (local) { openRecipeModal(local.id); return; }
      await ensureWikiCatalogLoaded();
      const hit = wikiState.catalog.find((w) => w.strMeal?.toLowerCase() === title.toLowerCase());
      if (hit && typeof openWikiDishPreview === "function") openWikiDishPreview(hit);
      else showToast(`Favorite dish: ${title}`);
      return;
    }
    if (e.target.closest(".friend-row-actions button")) return;
    const row = e.target.closest("[data-fp-open-card]");
    if (row) {
      const uid = row.dataset.fpOpenCard;
      const known = __socialState.profiles.find((p) => p.uid === uid);
      if (known) {
        __socialState.selectedProfile = known;
        renderFriendsDirectory();
      }
    }
  });
})();
