/**
 * CalPal - AI Powered Calorie Tracker
 * Core Javascript Application Logic
 */

// Initialize Database & Global State
const DEFAULT_STATE = {
  apiKey: "",
  profile: {
    name: "User",
    weight: 75,
    height: 175,
    age: 28,
    activity: "1.375", // Lightly active
    dietPreset: "balanced"
  },
  goals: {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65
  },
  history: {}, // Keyed by YYYY-MM-DD
  recipes: [], // Saved custom recipes
  chatHistory: [
    {
      sender: "incoming",
      text: "Hello! I'm your CalPal AI Nutrition Coach. How can I help you reach your goals today? I can suggest high-protein dinners, plan low-carb meals, or help analyze your calories.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]
};

let state = JSON.parse(localStorage.getItem("calpal_data")) || null;

// Prefill standard history data if state is empty to make charts look awesome right out of the box
if (!state) {
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  preseedHistoryData();
}

let currentDate = getFormattedDate(new Date());
let currentParsedItems = []; // Buffer for active AI log review
let currentAnalyzedRecipe = null; // Buffer for active recipe analysis

// -------------------------------------------------------------
// Preseed Mock Data Helper (7 Days History)
// -------------------------------------------------------------
function preseedHistoryData() {
  const today = new Date();
  const mealPresets = [
    {
      meals: [
        { type: "Breakfast", name: "Poha (1 plate) & 1 Cup Chai", calories: 340, protein: 6, carbs: 59, fat: 9.5 },
        { type: "Lunch", name: "2 Butter Roti with 1 katori Dal Tadka & Mix Veg Subji", calories: 490, protein: 17, carbs: 54, fat: 22 },
        { type: "Snack", name: "1 Samosa & 1 Cup Chai", calories: 350, protein: 6, carbs: 46, fat: 17.5 },
        { type: "Dinner", name: "1 katori Paneer Butter Masala with 2 Roti & Curd", calories: 610, protein: 21, carbs: 50, fat: 37 }
      ],
      water: 7,
      caffeine: 160
    },
    {
      meals: [
        { type: "Breakfast", name: "2 Masala Dosa with Sambar and Coconut Chutney", calories: 520, protein: 10, carbs: 72, fat: 21.5 },
        { type: "Lunch", name: "Jeera Rice (1 katori) with 1 katori Dal Fry & Curd", calories: 400, protein: 15, carbs: 50, fat: 12.5 },
        { type: "Snack", name: "Roasted Chana (1 cup) & Black Tea", calories: 180, protein: 12, carbs: 28, fat: 2.5 },
        { type: "Dinner", name: "Chicken Curry (1 katori) with 3 Chapati & Salad", calories: 570, protein: 32, carbs: 53, fat: 23 }
      ],
      water: 6,
      caffeine: 80
    },
    {
      meals: [
        { type: "Breakfast", name: "2 Aloo Parathas with 2 tbsp Curd", calories: 680, protein: 14, carbs: 95, fat: 24 },
        { type: "Lunch", name: "Paneer Bhurji (1 katori) with 2 Chapati & Raita", calories: 480, protein: 20, carbs: 38, fat: 28 },
        { type: "Dinner", name: "Yellow Moong Dal (1 katori) with 2 Roti and Gobi Subji", calories: 410, protein: 16, carbs: 48, fat: 15 }
      ],
      water: 5,
      caffeine: 90
    },
    {
      meals: [
        { type: "Breakfast", name: "Upma (1 plate) & Ginger Chai", calories: 310, protein: 6, carbs: 52, fat: 8.5 },
        { type: "Lunch", name: "1 plate Chole Bhature with Onion Salad", calories: 650, protein: 15, carbs: 75, fat: 32 },
        { type: "Snack", name: "1 cup Sprouts Salad & Lemon Water", calories: 150, protein: 9, carbs: 22, fat: 1.5 },
        { type: "Dinner", name: "1 plate Chicken Biryani with Cucumber Raita", calories: 680, protein: 31, carbs: 78, fat: 23 }
      ],
      water: 8,
      caffeine: 180
    },
    {
      meals: [
        { type: "Breakfast", name: "2 Steamed Idli with Sambar & Coconut Chutney", calories: 330, protein: 8, carbs: 51, fat: 10 },
        { type: "Lunch", name: "1 bowl Rajma Masala with 1 katori White Rice & Salad", calories: 440, protein: 16, carbs: 73, fat: 8.5 },
        { type: "Snack", name: "Bhel Puri (1 plate)", calories: 280, protein: 5, carbs: 48, fat: 8 },
        { type: "Dinner", name: "Egg Bhurji (2 eggs) with 2 Chapati & Curd", calories: 480, protein: 23, carbs: 38, fat: 21 }
      ],
      water: 8,
      caffeine: 90
    },
    {
      meals: [
        { type: "Breakfast", name: "Suji Halwa (1 plate) & 1 Cup Chai", calories: 450, protein: 7, carbs: 68, fat: 16.5 },
        { type: "Lunch", name: "2 Butter Naan with Paneer Butter Masala", calories: 780, protein: 22, carbs: 85, fat: 38 },
        { type: "Dinner", name: "1 plate Veg Biryani with Mirchi ka Salan", calories: 520, protein: 12, carbs: 75, fat: 18 }
      ],
      water: 4,
      caffeine: 90
    }
  ];

  for (let i = 6; i > 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = getFormattedDate(d);
    
    const preset = mealPresets[6 - i];
    state.history[dateStr] = {
      meals: preset.meals.map(m => ({
        id: Math.random().toString(36).substr(2, 9),
        ...m
      })),
      water: preset.water,
      caffeine: preset.caffeine
    };
  }
  
  // Set today's placeholder (empty to start)
  const todayStr = getFormattedDate(today);
  state.history[todayStr] = {
    meals: [],
    water: 0,
    caffeine: 0
  };
  
  saveState();
}

// -------------------------------------------------------------
// Database Persistence Helpers
// -------------------------------------------------------------
function saveState() {
  localStorage.setItem("calpal_data", JSON.stringify(state));
}

function getFormattedDate(dateObj) {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateDisplay(dateStr) {
  const todayStr = getFormattedDate(new Date());
  const dateObj = new Date(dateStr);
  
  if (dateStr === todayStr) {
    return "Today";
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === getFormattedDate(yesterday)) {
    return "Yesterday";
  }
  
  return dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function getDayData(dateStr) {
  if (!state.history[dateStr]) {
    state.history[dateStr] = {
      meals: [],
      water: 0,
      caffeine: 0
    };
    saveState();
  }
  return state.history[dateStr];
}

// Calculate streaks
function calculateStreak() {
  const today = new Date();
  let streak = 0;
  let checkDate = new Date();
  
  while (true) {
    const dateStr = getFormattedDate(checkDate);
    const dayData = state.history[dateStr];
    
    // If meals are logged, streak continues
    if (dayData && dayData.meals && dayData.meals.length > 0) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // If checking "today", we allow 0 logs since day isn't over.
      // But if we already checked yesterday and it was empty, we break.
      if (getFormattedDate(checkDate) === getFormattedDate(today)) {
        checkDate.setDate(checkDate.getDate() - 1);
        continue;
      }
      break;
    }
  }
  
  return streak || 1; // Minimum 1 day streak
}

// -------------------------------------------------------------
// High Fidelity MOCK AI Parse & Coach Engine
// -------------------------------------------------------------
const MOCK_FOOD_DATABASE = {
  roti: { kcal: 80, protein: 3, carbs: 15, fat: 1, unit: "medium chapati" },
  chapati: { kcal: 80, protein: 3, carbs: 15, fat: 1, unit: "medium item" },
  butterroti: { kcal: 110, protein: 3, carbs: 15, fat: 4, unit: "medium item" },
  dal: { kcal: 150, protein: 8, carbs: 22, fat: 4, unit: "1 katori (150g)" },
  tadka: { kcal: 160, protein: 8, carbs: 22, fat: 5, unit: "1 katori" },
  paneer: { kcal: 320, protein: 12, carbs: 10, fat: 26, unit: "1 katori Paneer Masala" },
  biryani: { kcal: 600, protein: 28, carbs: 70, fat: 22, unit: "1 plate (300g)" },
  dosa: { kcal: 280, protein: 5, carbs: 48, fat: 7, unit: "1 plain dosa" },
  masaladosa: { kcal: 350, protein: 6, carbs: 55, fat: 12, unit: "1 Masala Dosa" },
  idli: { kcal: 160, protein: 4, carbs: 34, fat: 0.5, unit: "2 items" },
  sambar: { kcal: 80, protein: 3, carbs: 14, fat: 1.5, unit: "1 katori" },
  chutney: { kcal: 90, protein: 1, carbs: 3, fat: 8, unit: "2 tbsp coconut" },
  chole: { kcal: 650, protein: 15, carbs: 75, fat: 32, unit: "Chole Bhature (1 plate)" },
  poha: { kcal: 250, protein: 4, carbs: 45, fat: 6, unit: "1 plate cooked" },
  upma: { kcal: 220, protein: 4, carbs: 38, fat: 5, unit: "1 plate cooked" },
  samosa: { kcal: 260, protein: 4, carbs: 32, fat: 14, unit: "1 medium item" },
  chai: { kcal: 90, protein: 2, carbs: 14, fat: 3.5, unit: "1 cup milk tea" },
  tea: { kcal: 90, protein: 2, carbs: 14, fat: 3.5, unit: "1 cup milk tea" },
  curd: { kcal: 100, protein: 4, carbs: 5, fat: 4, unit: "1 cup dahi (150g)" },
  dahi: { kcal: 100, protein: 4, carbs: 5, fat: 4, unit: "1 cup (150g)" },
  bhurji: { kcal: 220, protein: 14, carbs: 4, fat: 16, unit: "Egg Bhurji (2 eggs)" },
  paratha: { kcal: 290, protein: 5, carbs: 45, fat: 10, unit: "1 Aloo Paratha" },
  rice: { kcal: 150, protein: 3, carbs: 33, fat: 0.5, unit: "1 katori (130g cooked)" },
  salad: { kcal: 20, protein: 0.5, carbs: 4, fat: 0, unit: "onion cucumber salad" },
  curry: { kcal: 250, protein: 22, carbs: 8, fat: 14, unit: "1 katori chicken curry" },
  subji: { kcal: 120, protein: 3, carbs: 12, fat: 7, unit: "1 katori mix veg" },
  sabzi: { kcal: 120, protein: 3, carbs: 12, fat: 7, unit: "1 katori mix veg" },
  egg: { kcal: 70, protein: 6, carbs: 0, fat: 5, unit: "large boiled egg" }
};

// Natural language string keyword matching algorithm for Mock Analysis
function mockParseFood(text) {
  const normalized = text.toLowerCase().replace(/[^a-z0-9\s]/g, "");
  const words = normalized.split(/\s+/);
  const items = [];
  
  // Scans database and pulls items present in input
  Object.keys(MOCK_FOOD_DATABASE).forEach(key => {
    if (normalized.includes(key)) {
      const dbItem = MOCK_FOOD_DATABASE[key];
      // Quantities estimation
      let quantity = 1;
      const numMatch = normalized.match(new RegExp(`(\\d+)\\s*${key}`));
      if (numMatch) {
        quantity = parseInt(numMatch[1]);
      }
      
      items.push({
        name: dbItem.unit.includes("item") || dbItem.unit.includes("slice") || dbItem.unit.includes("cup")
              ? `${quantity}x ${key.charAt(0).toUpperCase() + key.slice(1)}`
              : `${key.charAt(0).toUpperCase() + key.slice(1)} (${dbItem.unit})`,
        amount: dbItem.unit,
        calories: Math.round(dbItem.kcal * quantity),
        protein: Math.round(dbItem.protein * quantity),
        carbs: Math.round(dbItem.carbs * quantity),
        fat: Math.round(dbItem.fat * quantity)
      });
    }
  });

  // If no items matched, create a generic plausible food item based on the string length / text hash
  if (items.length === 0) {
    // Generate a deterministically hashed item so typing the same thing gets same result
    let hash = 0;
    for (let i = 0; i < normalized.length; i++) {
      hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
    }
    hash = Math.abs(hash);
    
    const calGen = 200 + (hash % 400);
    const protGen = 5 + (hash % 30);
    const fatGen = 2 + (hash % 20);
    const carbGen = Math.max(0, Math.round((calGen - (protGen * 4) - (fatGen * 9)) / 4));
    
    // Shorten typed input for display name
    let displayName = text.trim();
    if (displayName.length > 30) {
      displayName = displayName.substring(0, 27) + "...";
    }

    items.push({
      name: displayName,
      amount: "1 serving",
      calories: calGen,
      protein: protGen,
      carbs: carbGen,
      fat: fatGen
    });
  }

  return { items };
}

// Mock AI Coach responses based on keywords
function mockCoachReply(userMsg) {
  const msg = userMsg.toLowerCase();
  
  if (msg.includes("hello") || msg.includes("hi ") || msg.includes("hey")) {
    return "Namaste! I'm your CalPal AI Nutrition Coach. What Indian nutritional or dietary goals can we work on today?";
  }
  
  if (msg.includes("protein") && (msg.includes("veg") || msg.includes("vegetarian"))) {
    return "### Indian Vegetarian Protein Sources 🌱\n\nMeeting protein goals as a vegetarian in India can be challenging but highly achievable! Excellent sources include:\n\n* **Paneer (Cottage Cheese)**: ~18g protein per 100g. Palak Paneer or Grilled Paneer is excellent.\n* **Soya Chunks / Meal**: ~52g protein per 100g dry! Extremely high protein and low cost.\n* **Greek Yogurt / Hung Curd**: ~15g protein per cup. A great alternative to standard curd.\n* **Dals and Legumes**: Yellow Moong Dal, Masoor Dal, Rajma, Chana. Pair with rice or roti for a complete amino acid profile.\n* **Sattu Powder (Roasted Gram Flour)**: ~20g protein per 100g. Mix it in water with lemon for a protein-rich summer drink.\n\n*Tip:* Add a scoop of whey protein or consume soya chunks daily if you struggle to hit targets above 100g.";
  }
  
  if (msg.includes("protein")) {
    return "### Protein Essentials in Indian Diets 🍗🌱\n\nProtein is key for muscle recovery and keeping you full. \n\n* **Non-Vegetarian**: Chicken breast (31g protein/100g), fish (salmon/pomfret), eggs (6g per egg - egg bhurji is a great breakfast!).\n* **Vegetarian Options**: Paneer, soya chunks, Greek curd, and paneer bhurji.\n* **Combination meals**: Dal-Chawal or Khichdi (pairs cereals and pulses to form complete proteins).\n\n*Tip:* Try to include at least one solid protein source in every meal (e.g. eggs/paneer for breakfast, dal/chicken for lunch, curd/sprouts for snacks).";
  }
  
  if (msg.includes("roti") && msg.includes("rice")) {
    return "### Roti vs. White Rice: Which is better? 🌾\n\nThis is a classic question in Indian households. Both are fine in moderation, but they have key differences:\n\n1. **Roti (Whole Wheat)**:\n   - **Calories**: ~80 kcal per medium roti.\n   - **Pros**: Higher in fiber and protein. Digestible slower, keeping you full longer (lower Glycemic Index).\n2. **White Rice (Basmati)**:\n   - **Calories**: ~150 kcal per katori (cooked).\n   - **Pros**: Easy to digest, gluten-free.\n   - **Cons**: Lower in fiber, easier to overeat.\n\n*Verdict:* For fat loss, Roti is slightly superior due to satiety, but you can eat rice too! Just control the portion size (use a small katori to measure rice) and pair it with lots of fiber (vegetables/salad) and protein (dal/paneer/chicken).";
  }
  
  if (msg.includes("carb") || msg.includes("keto") || msg.includes("carbohydrate")) {
    return "### Carbohydrate Management in Indian Meals 🌾\n\nIndian diets tend to be carb-heavy (roti, rice, potatoes, dosas). To balance your plate:\n\n* **Reduce portion sizes of grains**: Limit to 2 rotis or 1 small bowl of rice per meal.\n* **Increase Fiber**: Dedicate half your plate to subjis (green vegetables) and cucumber/onion salads.\n* **Switch to Complex Carbs**: Choose brown rice, millet rotis (Ragi, Jowar, Bajra), or oats instead of maida (refined flour) and white rice.\n* **Keto Note**: Standard Indian keto involves heavy use of paneer, butter, leafy greens, coconut oil, eggs, and chicken, avoiding all roti, rice, dals, and sugar.";
  }

  if (msg.includes("calorie") || msg.includes("lose") || msg.includes("weight") || msg.includes("deficit")) {
    const dailyGoal = state.goals.calories;
    return `### Indian Diet Fat Loss Strategy ⚖️\n\nYour current daily target is **${dailyGoal} kcal**.\n\nTo lose fat successfully on an Indian diet:\n1. **Portion Control**: Avoid adding excessive ghee or oil to dals and subjis (1 tsp of oil is 45 kcal!).\n2. **Prioritize Protein**: Ensure you don't just eat carbs (e.g., replace a biscuit snack with roasted chana or a boiled egg).\n3. **Measure Your Food**: Use katoris and tablespoons for accuracy. A 'plate' of biryani or 'two large bhaturas' can easily exceed 800-1000 kcal!\n4. **Stay Hydrated**: Drink warm water or lime juice (without sugar) to combat false hunger pangs.`;
  }
  
  if (msg.includes("recipe") || msg.includes("meal ideas") || msg.includes("cook")) {
    return "### Healthy Recipe: Paneer & Bell Pepper Stir-Fry (Veg Kadai Paneer) 🫑🧀\n\n**Ingredients (2 servings):**\n* 200g low-fat Paneer, cubed\n* 1 medium capsicum (bell pepper), sliced\n* 1 medium onion, sliced\n* 1 tbsp mustard or olive oil\n* 1/2 tsp cumin seeds, ginger-garlic paste\n* Spices: Turmeric, coriander powder, garam masala, chili powder\n\n**Instructions:**\n1. Heat oil in a kadai (pan). Add cumin seeds and let them splutter. Add ginger-garlic paste and onions, sauteing until translucent.\n2. Add capsicum and cook for 3 minutes (keep them crunchy).\n3. Add paneer cubes, spices, and salt. Stir gently on low heat for 3-4 minutes.\n4. Garnish with fresh coriander leaves.\n\n*Per serving:* ~260 kcal, 15g Protein, 8g Carbs, 18g Fat. Serve with 1 dry Roti.";
  }

  return "Eating a balanced Indian diet rich in dals, local vegetables, and lean proteins is a fantastic way to reach your fitness goals. \n\nAre you looking to plan a vegetarian or non-vegetarian diet? Let me know your preferences, and I'll customize a meal plan for you!";
}

// -------------------------------------------------------------
// Live Gemini API Helper
// -------------------------------------------------------------
async function callGemini(systemInstruction, userPrompt, jsonSchema = null) {
  if (!state.apiKey) {
    throw new Error("No API key available");
  }
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${state.apiKey}`;
  
  const requestBody = {
    contents: [{
      parts: [{
        text: userPrompt
      }]
    }],
    systemInstruction: {
      parts: [{
        text: systemInstruction
      }]
    }
  };

  if (jsonSchema) {
    requestBody.generationConfig = {
      responseMimeType: "application/json",
      responseSchema: jsonSchema
    };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API returned error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const outputText = result.candidates[0].content.parts[0].text;
  
  if (jsonSchema) {
    return JSON.parse(outputText);
  }
  return outputText;
}

// Main API call for food logs
async function analyzeFoodInput(text) {
  if (!state.apiKey) {
    // Fallback to local mockup
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockParseFood(text));
      }, 1500);
    });
  }

  const systemInstruction = `You are CalPal AI, an expert nutritionist specializing in Indian cuisine and eating habits. Your task is to parse the user's food description (which will often include Indian dishes, ingredients, and colloquial portion sizes like 'katori', 'cup of chai', 'medium roti', 'bowl of dal', 'plate of biryani'), break it down into individual food items with estimated standard metric weights (e.g., '1 medium chapati - 40g', '150g dal tadka', '200g chicken biryani'), and calculate their calories, protein, carbs, and fat (in grams) accurately based on standard Indian nutritional databases.`;
  
  const jsonSchema = {
    type: "OBJECT",
    properties: {
      items: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            amount: { type: "STRING" },
            calories: { type: "INTEGER" },
            protein: { type: "INTEGER" },
            carbs: { type: "INTEGER" },
            fat: { type: "INTEGER" }
          },
          required: ["name", "amount", "calories", "protein", "carbs", "fat"]
        }
      }
    },
    required: ["items"]
  };

  return await callGemini(systemInstruction, text, jsonSchema);
}

// Chatbot Coach call
async function askAICoach(history, message) {
  if (!state.apiKey) {
    // Fallback to local mockup
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockCoachReply(message));
      }, 1000);
    });
  }

  const systemInstruction = `You are CalPal AI Coach, a supportive, knowledgeable, and friendly nutrition coach specializing in Indian diets and lifestyle. Keep your responses relatively short, actionable, and formatted in clean markdown. Provide health tips, recipe suggestions (focusing on Indian recipes, both veg and non-veg), and answer queries regarding calorie tracking, macros, and fitness. Emphasize Indian protein sources (like paneer, soya chunks, dals, sattu, eggs, chicken curry) and help optimize traditional Indian meals. Incorporate the user's profile details: Age: ${state.profile.age}, Weight: ${state.profile.weight}kg, Height: ${state.profile.height}cm, Target Calories: ${state.goals.calories} kcal, Protein: ${state.goals.protein}g.`;
  
  // Format history for Gemini API
  const apiHistory = history.map(h => ({
    role: h.sender === "outgoing" ? "user" : "model",
    parts: [{ text: h.text }]
  }));
  
  // We can just construct a single prompt with past conversation history
  let conversationPrompt = "Here is the conversation history so far:\n";
  history.forEach(h => {
    conversationPrompt += `${h.sender === "outgoing" ? "User" : "Coach"}: ${h.text}\n`;
  });
  conversationPrompt += `\nUser's new message: ${message}\nCoach:`;

  return await callGemini(systemInstruction, conversationPrompt);
}

// Recipe analyzer call
async function analyzeRecipeInput(name, recipeText, servings) {
  if (!state.apiKey) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Build mock recipe details
        const parsed = mockParseFood(recipeText);
        let totalCals = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;
        
        parsed.items.forEach(item => {
          totalCals += item.calories;
          totalProtein += item.protein;
          totalCarbs += item.carbs;
          totalFat += item.fat;
        });

        resolve({
          name: name || "Healthy Recipe",
          servings: servings,
          ingredients: parsed.items.map(item => `${item.name} (${item.calories} kcal)`),
          total: { calories: totalCals, protein: totalProtein, carbs: totalCarbs, fat: totalFat },
          perServing: {
            calories: Math.round(totalCals / servings),
            protein: Math.round(totalProtein / servings),
            carbs: Math.round(totalCarbs / servings),
            fat: Math.round(totalFat / servings)
          }
        });
      }, 1500);
    });
  }

  const systemInstruction = `You are CalPal AI, an expert recipe analyst specializing in Indian cooking. Parse the user's recipe text (which may contain traditional Indian spices, ghee, paneer, dals, millets, or rice varieties), compute the total ingredients list, and provide nutrition facts both in total and divided by the number of servings requested. Make sure the outputs are integers.`;
  
  const jsonSchema = {
    type: "OBJECT",
    properties: {
      name: { type: "STRING" },
      servings: { type: "INTEGER" },
      ingredients: {
        type: "ARRAY",
        items: { type: "STRING" }
      },
      total: {
        type: "OBJECT",
        properties: {
          calories: { type: "INTEGER" },
          protein: { type: "INTEGER" },
          carbs: { type: "INTEGER" },
          fat: { type: "INTEGER" }
        },
        required: ["calories", "protein", "carbs", "fat"]
      },
      perServing: {
        type: "OBJECT",
        properties: {
          calories: { type: "INTEGER" },
          protein: { type: "INTEGER" },
          carbs: { type: "INTEGER" },
          fat: { type: "INTEGER" }
        },
        required: ["calories", "protein", "carbs", "fat"]
      }
    },
    required: ["name", "servings", "ingredients", "total", "perServing"]
  };

  const userPrompt = `Recipe Name: ${name || 'Unnamed Recipe'}\nServings: ${servings}\nRecipe Content:\n${recipeText}`;
  return await callGemini(systemInstruction, userPrompt, jsonSchema);
}

// -------------------------------------------------------------
// UI Renderer Controller
// -------------------------------------------------------------
function renderAll() {
  const data = getDayData(currentDate);
  const goalCals = state.goals.calories;
  
  // Calculate consumed macros
  let eatenCals = 0;
  let eatenProtein = 0;
  let eatenCarbs = 0;
  let eatenFat = 0;
  
  data.meals.forEach(m => {
    eatenCals += m.calories;
    eatenProtein += m.protein;
    eatenCarbs += m.carbs;
    eatenFat += m.fat;
  });

  // Calculate Net/Left
  const netCals = eatenCals;
  const leftCals = Math.max(0, goalCals - netCals);
  
  // 1. Update Core Header Displays
  document.getElementById("greeting").textContent = `Hello, ${state.profile.name}!`;
  document.getElementById("date-display").textContent = formatDateDisplay(currentDate);
  document.getElementById("streak-count").textContent = `${calculateStreak()} Day Streak`;

  // 2. Update Calorie Circular Display
  document.getElementById("calories-left").textContent = leftCals.toLocaleString();
  document.getElementById("calorie-target").textContent = goalCals.toLocaleString();
  document.getElementById("calorie-eaten").textContent = eatenCals.toLocaleString();
  document.getElementById("calorie-net").textContent = netCals.toLocaleString();

  // Progress Ring logic
  const ring = document.getElementById("calorie-progress-ring");
  const dashArray = 534; // 2 * pi * r (r=85)
  const percent = Math.min(100, (eatenCals / goalCals) * 100);
  const offset = dashArray - (dashArray * percent) / 100;
  ring.style.strokeDashoffset = offset;

  // 3. Update Macro progress cards
  renderMacroRing("protein", eatenProtein, state.goals.protein);
  renderMacroRing("carbs", eatenCarbs, state.goals.carbs);
  renderMacroRing("fat", eatenFat, state.goals.fat);

  // 4. Render Water Cups
  renderWaterSection(data.water);

  // 5. Render Caffeine Meter
  renderCaffeineMeter(data.caffeine);

  // 6. Draw Trends Chart
  drawTrendsChart();

  // 7. Render Log Timelines
  renderLogTimelines(data.meals);

  // 8. Render Recipes List
  renderRecipeBook();
}

function renderMacroRing(macroName, eaten, target) {
  document.getElementById(`${macroName}-eaten`).textContent = eaten;
  document.getElementById(`${macroName}-target`).textContent = target;
  
  const pct = target > 0 ? Math.round((eaten / target) * 100) : 0;
  document.getElementById(`${macroName}-pct`).textContent = `${pct}%`;
  
  const ring = document.getElementById(`${macroName}-ring`);
  const dashArray = 251.2; // 2 * pi * r (r=40)
  const offset = Math.max(0, dashArray - (dashArray * Math.min(100, pct)) / 100);
  ring.style.strokeDashoffset = offset;
}

function renderWaterSection(waterCups) {
  const container = document.getElementById("water-cups-container");
  container.innerHTML = "";
  
  const totalTarget = 8;
  const currentLogged = waterCups || 0;
  
  document.getElementById("water-stat").textContent = `${currentLogged} / ${totalTarget} cups`;
  
  // Render up to max(totalTarget, currentLogged)
  const renderLimit = Math.max(totalTarget, currentLogged);
  for (let i = 1; i <= renderLimit; i++) {
    const cup = document.createElement("i");
    cup.setAttribute("data-lucide", "droplet");
    cup.classList.add("water-cup-icon");
    if (i <= currentLogged) {
      cup.classList.add("filled");
    }
    
    // Quick log handler by clicking individual droplet
    cup.addEventListener("click", () => {
      const data = getDayData(currentDate);
      if (cup.classList.contains("filled")) {
        data.water = Math.max(0, i - 1);
      } else {
        data.water = i;
      }
      saveState();
      renderAll();
    });
    
    container.appendChild(cup);
  }
  
  // Re-init lucide icons on water cups
  lucide.createIcons({
    attrs: {
      class: 'water-cup-icon'
    },
    nameAttr: 'data-lucide'
  });
}

function renderCaffeineMeter(caffeineMg) {
  document.getElementById("caffeine-stat").textContent = `${caffeineMg} / 400 mg`;
  const pct = Math.min(100, (caffeineMg / 400) * 100);
  
  const bar = document.getElementById("caffeine-bar");
  bar.style.width = `${pct}%`;
  
  const container = bar.parentElement;
  if (caffeineMg >= 400) {
    container.classList.add("warning");
  } else {
    container.classList.remove("warning");
  }
}

// -------------------------------------------------------------
// Interactive SVG Trends Chart Drawing
// -------------------------------------------------------------
let activeTrendTab = "calories";

function drawTrendsChart() {
  const svg = document.getElementById("weekly-trends-chart");
  svg.innerHTML = "";
  
  // Fetch last 7 days history including today
  const last7Days = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = getFormattedDate(d);
    last7Days.push({
      dateStr: dateStr,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      data: getDayData(dateStr)
    });
  }
  
  const width = 500;
  const height = 200;
  const paddingLeft = 40;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;
  
  const graphWidth = width - paddingLeft - paddingRight;
  const graphHeight = height - paddingTop - paddingBottom;
  
  // Calculate values based on active tab
  const dataPoints = last7Days.map(day => {
    let value = 0;
    if (activeTrendTab === "calories") {
      value = day.data.meals.reduce((sum, m) => sum + m.calories, 0);
    } else {
      // Macros combined grams
      value = day.data.meals.reduce((sum, m) => sum + m.protein + m.carbs + m.fat, 0);
    }
    return { label: day.label, value: value };
  });
  
  // Calculate max value for scaling
  const maxVal = Math.max(...dataPoints.map(d => d.value), activeTrendTab === "calories" ? state.goals.calories : 200);
  const yMax = Math.ceil(maxVal / 100) * 100;
  
  // Draw helper grid lines
  const gridLinesCount = 4;
  for (let i = 0; i <= gridLinesCount; i++) {
    const yVal = (yMax / gridLinesCount) * i;
    const yPos = height - paddingBottom - (yVal / yMax) * graphHeight;
    
    // Grid line
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", paddingLeft);
    line.setAttribute("y1", yPos);
    line.setAttribute("x2", width - paddingRight);
    line.setAttribute("y2", yPos);
    line.setAttribute("stroke", "rgba(255, 255, 255, 0.05)");
    line.setAttribute("stroke-width", "1");
    svg.appendChild(line);
    
    // Y-axis Label
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", paddingLeft - 8);
    text.setAttribute("y", yPos + 4);
    text.setAttribute("fill", "#64748b");
    text.setAttribute("font-size", "9");
    text.setAttribute("text-anchor", "end");
    text.textContent = yVal;
    svg.appendChild(text);
  }
  
  // Draw bars
  const barWidth = 30;
  const colSpacing = graphWidth / dataPoints.length;
  
  dataPoints.forEach((dp, index) => {
    const xPos = paddingLeft + (index * colSpacing) + (colSpacing / 2) - (barWidth / 2);
    const barHeight = (dp.value / yMax) * graphHeight;
    const yPos = height - paddingBottom - barHeight;
    
    // Bar container (group)
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.classList.add("chart-bar-group");
    
    // Actual bar rect
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", xPos);
    rect.setAttribute("y", yPos);
    rect.setAttribute("width", barWidth);
    rect.setAttribute("height", Math.max(2, barHeight));
    rect.setAttribute("rx", "4");
    rect.setAttribute("fill", activeTrendTab === "calories" ? "url(#cal-gradient)" : "var(--secondary)");
    rect.setAttribute("opacity", "0.8");
    rect.style.transition = "all 0.3s ease";
    
    // Hover interactions
    rect.addEventListener("mouseenter", () => {
      rect.setAttribute("opacity", "1");
      tooltip.setAttribute("opacity", "1");
      tooltipText.textContent = `${dp.value} ${activeTrendTab === "calories" ? 'kcal' : 'g'}`;
      tooltipText.setAttribute("x", xPos + barWidth / 2);
      tooltipText.setAttribute("y", yPos - 8);
    });
    rect.addEventListener("mouseleave", () => {
      rect.setAttribute("opacity", "0.8");
      tooltip.setAttribute("opacity", "0");
    });
    
    group.appendChild(rect);
    
    // X-axis label
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", xPos + barWidth / 2);
    label.setAttribute("y", height - 10);
    label.setAttribute("fill", "#94a3b8");
    label.setAttribute("font-size", "10");
    label.setAttribute("text-anchor", "middle");
    label.textContent = dp.label;
    group.appendChild(label);
    
    svg.appendChild(group);
  });
  
  // Render Target Baseline line
  if (activeTrendTab === "calories") {
    const targetY = height - paddingBottom - (state.goals.calories / yMax) * graphHeight;
    const targetLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    targetLine.setAttribute("x1", paddingLeft);
    targetLine.setAttribute("y1", targetY);
    targetLine.setAttribute("x2", width - paddingRight);
    targetLine.setAttribute("y2", targetY);
    targetLine.setAttribute("stroke", "rgba(16, 185, 129, 0.4)");
    targetLine.setAttribute("stroke-width", "1.5");
    targetLine.setAttribute("stroke-dasharray", "4 4");
    svg.appendChild(targetLine);
  }

  // Floating Tooltip Group
  const tooltip = document.createElementNS("http://www.w3.org/2000/svg", "g");
  tooltip.setAttribute("opacity", "0");
  tooltip.style.transition = "opacity 0.2s ease";
  
  const tooltipText = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tooltipText.setAttribute("fill", "#ffffff");
  tooltipText.setAttribute("font-size", "10");
  tooltipText.setAttribute("font-weight", "600");
  tooltipText.setAttribute("text-anchor", "middle");
  tooltip.appendChild(tooltipText);
  svg.appendChild(tooltip);
}

// -------------------------------------------------------------
// Meal Timelines Renderer
// -------------------------------------------------------------
function renderLogTimelines(meals) {
  const dashContainer = document.getElementById("dashboard-meals-container");
  const logContainer = document.getElementById("log-meals-container");
  
  // Group meals by meal type (Breakfast, Lunch, Dinner, Snack)
  const categories = ["Breakfast", "Lunch", "Dinner", "Snack"];
  const grouped = { Breakfast: [], Lunch: [], Dinner: [], Snack: [] };
  
  meals.forEach(m => {
    const cat = m.type || "Snack";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(m);
  });
  
  const hasMeals = meals.length > 0;
  
  // Update visibility on empty states
  if (hasMeals) {
    document.getElementById("dashboard-timeline-empty").classList.add("hidden");
    document.getElementById("log-timeline-empty").classList.add("hidden");
    dashContainer.classList.remove("hidden");
    logContainer.classList.remove("hidden");
  } else {
    document.getElementById("dashboard-timeline-empty").classList.remove("hidden");
    document.getElementById("log-timeline-empty").classList.remove("hidden");
    dashContainer.classList.add("hidden");
    logContainer.classList.add("hidden");
    return;
  }
  
  const makeTimelineHTML = (groupObj) => {
    let html = "";
    categories.forEach(cat => {
      const items = groupObj[cat];
      if (!items || items.length === 0) return;
      
      let catCals = 0;
      let catProt = 0;
      let catCarb = 0;
      let catFat = 0;
      
      let itemsHtml = "";
      items.forEach(item => {
        catCals += item.calories;
        catProt += item.protein;
        catCarb += item.carbs;
        catFat += item.fat;
        
        itemsHtml += `
          <div class="meal-item-row">
            <div class="meal-item-info">
              <span class="meal-item-name">${item.name}</span>
              <span class="meal-item-weight">${item.amount || '1 portion'}</span>
            </div>
            <div class="meal-item-right">
              <div class="meal-item-cals-val">${item.calories} kcal</div>
              <div class="meal-item-macros-val">
                <span class="text-protein">${item.protein}P</span>
                <span class="text-carbs">${item.carbs}C</span>
                <span class="text-fat">${item.fat}F</span>
              </div>
              <button class="delete-meal-btn" data-id="${item.id}" title="Remove logged food">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </div>
        `;
      });
      
      const catIcon = cat === "Breakfast" ? "coffee" : cat === "Lunch" ? "utensils" : cat === "Dinner" ? "salad" : "cookie";
      
      html += `
        <div class="meal-group-block">
          <div class="meal-group-header">
            <div class="meal-group-title">
              <i data-lucide="${catIcon}"></i>
              <span>${cat}</span>
            </div>
            <div class="meal-group-macros">
              <span><b>${catCals}</b> kcal</span>
              <span>P: ${catProt}g</span>
              <span>C: ${catCarb}g</span>
              <span>F: ${catFat}g</span>
            </div>
          </div>
          <div class="meal-items-list">
            ${itemsHtml}
          </div>
        </div>
      `;
    });
    return html;
  };
  
  const timelineHTML = makeTimelineHTML(grouped);
  dashContainer.innerHTML = timelineHTML;
  logContainer.innerHTML = timelineHTML;
  
  // Re-draw lucide icons
  lucide.createIcons();
  
  // Add delete listeners to both lists
  document.querySelectorAll(".delete-meal-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const mealId = btn.getAttribute("data-id");
      deleteMeal(mealId);
    });
  });
}

function deleteMeal(id) {
  const data = getDayData(currentDate);
  data.meals = data.meals.filter(m => m.id !== id);
  saveState();
  renderAll();
}

// -------------------------------------------------------------
// Custom Saved Recipe Book Renderer
// -------------------------------------------------------------
function renderRecipeBook() {
  const grid = document.getElementById("recipe-book-grid");
  const empty = document.getElementById("recipe-book-empty");
  const countSpan = document.getElementById("recipe-book-count");
  
  const recipes = state.recipes || [];
  countSpan.textContent = `${recipes.length} Recipe${recipes.length !== 1 ? 's' : ''} Saved`;
  
  if (recipes.length === 0) {
    empty.classList.remove("hidden");
    grid.classList.add("hidden");
    return;
  }
  
  empty.classList.add("hidden");
  grid.classList.remove("hidden");
  grid.innerHTML = "";
  
  recipes.forEach((r, idx) => {
    const card = document.createElement("div");
    card.classList.add("recipe-card-box");
    
    card.innerHTML = `
      <div class="recipe-card-header">
        <h4 class="recipe-card-title">${r.name}</h4>
        <span class="recipe-card-servings">${r.servings} serving${r.servings !== 1 ? 's' : ''}</span>
      </div>
      <div class="recipe-card-stats">
        <div>
          <span class="lbl">Kcal</span>
          <span class="num text-primary">${r.perServing.calories}</span>
        </div>
        <div>
          <span class="lbl">Prot</span>
          <span class="num text-protein">${r.perServing.protein}g</span>
        </div>
        <div>
          <span class="lbl">Carb</span>
          <span class="num text-carbs">${r.perServing.carbs}g</span>
        </div>
        <div>
          <span class="lbl">Fat</span>
          <span class="num text-fat">${r.perServing.fat}g</span>
        </div>
      </div>
      <div class="recipe-card-actions">
        <button class="btn btn-sm btn-outline log-saved-recipe-btn" data-index="${idx}">
          <i data-lucide="plus"></i> Log Serving
        </button>
      </div>
      <button class="delete-recipe-btn" data-index="${idx}" title="Delete Saved Recipe">
        <i data-lucide="x"></i>
      </button>
    `;
    
    grid.appendChild(card);
  });
  
  lucide.createIcons();
  
  // Register click events
  document.querySelectorAll(".log-saved-recipe-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-index"));
      const r = state.recipes[idx];
      logRecipeServingDirectly(r);
    });
  });
  
  document.querySelectorAll(".delete-recipe-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-index"));
      state.recipes.splice(idx, 1);
      saveState();
      renderRecipeBook();
    });
  });
}

function logRecipeServingDirectly(recipe) {
  const data = getDayData(currentDate);
  data.meals.push({
    id: Math.random().toString(36).substr(2, 9),
    type: "Lunch", // Default to lunch
    name: `${recipe.name} (1 serving)`,
    amount: "1 serving",
    calories: recipe.perServing.calories,
    protein: recipe.perServing.protein,
    carbs: recipe.perServing.carbs,
    fat: recipe.perServing.fat
  });
  
  saveState();
  renderAll();
  
  // Flash feedback on button press
  alert(`Logged 1 serving of "${recipe.name}" to today's logs!`);
}

// -------------------------------------------------------------
// Interactive AI Logging Handler (AILogger)
// -------------------------------------------------------------
async function handleAnalyzeFood() {
  const textarea = document.getElementById("freestyle-textarea");
  const text = textarea.value.trim();
  
  if (!text) {
    alert("Please type what you ate before analyzing!");
    return;
  }
  
  // Reset and show loader
  const loader = document.getElementById("ai-loading");
  const review = document.getElementById("review-panel");
  const analyzeBtn = document.getElementById("analyze-food-btn");
  
  loader.classList.remove("hidden");
  review.classList.add("hidden");
  analyzeBtn.disabled = true;
  
  // Loading animations
  const steps = [
    document.getElementById("step-1"),
    document.getElementById("step-2"),
    document.getElementById("step-3")
  ];
  
  steps.forEach(s => s.className = "loading-step");
  steps[0].classList.add("active");
  
  const stepTimer1 = setTimeout(() => {
    steps[0].className = "loading-step completed";
    steps[1].classList.add("active");
  }, 500);
  
  const stepTimer2 = setTimeout(() => {
    steps[1].className = "loading-step completed";
    steps[2].classList.add("active");
  }, 1000);
  
  try {
    const result = await analyzeFoodInput(text);
    clearTimeout(stepTimer1);
    clearTimeout(stepTimer2);
    
    steps[2].className = "loading-step completed";
    
    setTimeout(() => {
      loader.classList.add("hidden");
      analyzeBtn.disabled = false;
      
      currentParsedItems = result.items || [];
      renderReviewPanel();
    }, 300);
    
  } catch (err) {
    clearTimeout(stepTimer1);
    clearTimeout(stepTimer2);
    loader.classList.add("hidden");
    analyzeBtn.disabled = false;
    alert(`Failed to analyze food: ${err.message}`);
  }
}

function renderReviewPanel() {
  const panel = document.getElementById("review-panel");
  const container = document.getElementById("review-items-container");
  
  panel.classList.remove("hidden");
  container.innerHTML = "";
  
  let totalCals = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  
  currentParsedItems.forEach((item, idx) => {
    totalCals += item.calories;
    totalProtein += item.protein;
    totalCarbs += item.carbs;
    totalFat += item.fat;
    
    const row = document.createElement("div");
    row.classList.add("review-item-box");
    
    row.innerHTML = `
      <div class="review-item-main">
        <span class="review-item-title">${item.name}</span>
        <div class="review-item-metrics">
          <span><b>${item.calories}</b> kcal</span>
          <span class="text-protein">P: ${item.protein}g</span>
          <span class="text-carbs">C: ${item.carbs}g</span>
          <span class="text-fat">F: ${item.fat}g</span>
        </div>
      </div>
      <div class="review-item-adjust">
        <label>Calorie Weighting</label>
        <input type="number" class="weight-input" data-index="${idx}" value="${item.calories}" min="0">
      </div>
      <button class="remove-review-btn" data-index="${idx}" title="Remove item">
        <i data-lucide="x"></i>
      </button>
    `;
    
    // Wire input changes to dynamically update calories
    row.querySelector(".weight-input").addEventListener("input", (e) => {
      const val = parseInt(e.target.value) || 0;
      // Pro-rate macros based on calorie scaling factor
      const oldCals = currentParsedItems[idx].calories;
      const ratio = oldCals > 0 ? val / oldCals : 1;
      
      currentParsedItems[idx].calories = val;
      currentParsedItems[idx].protein = Math.round(currentParsedItems[idx].protein * ratio);
      currentParsedItems[idx].carbs = Math.round(currentParsedItems[idx].carbs * ratio);
      currentParsedItems[idx].fat = Math.round(currentParsedItems[idx].fat * ratio);
      
      updateReviewSummary();
    });
    
    // Wire remove item button
    row.querySelector(".remove-review-btn").addEventListener("click", () => {
      currentParsedItems.splice(idx, 1);
      renderReviewPanel();
    });
    
    container.appendChild(row);
  });
  
  lucide.createIcons();
  updateReviewSummary();
}

function updateReviewSummary() {
  let totalCals = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  
  currentParsedItems.forEach(item => {
    totalCals += item.calories;
    totalProtein += item.protein;
    totalCarbs += item.carbs;
    totalFat += item.fat;
  });
  
  document.getElementById("review-total-cals").textContent = `${totalCals} kcal`;
  document.getElementById("review-total-protein").textContent = `${totalProtein}g`;
  document.getElementById("review-total-carbs").textContent = `${totalCarbs}g`;
  document.getElementById("review-total-fat").textContent = `${totalFat}g`;
}

function saveReviewLogs() {
  if (currentParsedItems.length === 0) {
    alert("No items left to log!");
    return;
  }
  
  const mealType = document.getElementById("meal-type-select").value;
  const data = getDayData(currentDate);
  
  currentParsedItems.forEach(item => {
    data.meals.push({
      id: Math.random().toString(36).substr(2, 9),
      type: mealType,
      ...item
    });
  });
  
  saveState();
  renderAll();
  
  // Clear textarea & close panel
  document.getElementById("freestyle-textarea").value = "";
  document.getElementById("review-panel").classList.add("hidden");
  
  alert("Successfully logged to timeline!");
}

// -------------------------------------------------------------
// Interactive Recipe Analyzer Handler
// -------------------------------------------------------------
async function handleAnalyzeRecipe() {
  const nameInput = document.getElementById("recipe-name-input");
  const textarea = document.getElementById("recipe-textarea");
  const servingsInput = document.getElementById("recipe-servings");
  
  const name = nameInput.value.trim();
  const text = textarea.value.trim();
  const servings = parseInt(servingsInput.value) || 1;
  
  if (!text) {
    alert("Please enter recipe ingredients before analyzing!");
    return;
  }
  
  const loader = document.getElementById("recipe-loading");
  const resultPanel = document.getElementById("recipe-result-panel");
  const analyzeBtn = document.getElementById("analyze-recipe-btn");
  
  loader.classList.remove("hidden");
  resultPanel.classList.add("hidden");
  analyzeBtn.disabled = true;
  
  // Custom timers for steps
  const steps = [
    document.getElementById("r-step-1"),
    document.getElementById("r-step-2"),
    document.getElementById("r-step-3")
  ];
  
  steps.forEach(s => s.className = "loading-step");
  steps[0].classList.add("active");
  
  const timer1 = setTimeout(() => {
    steps[0].className = "loading-step completed";
    steps[1].classList.add("active");
  }, 500);
  
  const timer2 = setTimeout(() => {
    steps[1].className = "loading-step completed";
    steps[2].classList.add("active");
  }, 1000);
  
  try {
    const result = await analyzeRecipeInput(name, text, servings);
    clearTimeout(timer1);
    clearTimeout(timer2);
    
    steps[2].className = "loading-step completed";
    
    setTimeout(() => {
      loader.classList.add("hidden");
      analyzeBtn.disabled = false;
      
      currentAnalyzedRecipe = result;
      renderRecipeResultPanel();
    }, 300);
  } catch (err) {
    clearTimeout(timer1);
    clearTimeout(timer2);
    loader.classList.add("hidden");
    analyzeBtn.disabled = false;
    alert(`Failed to analyze recipe: ${err.message}`);
  }
}

function renderRecipeResultPanel() {
  const r = currentAnalyzedRecipe;
  if (!r) return;
  
  document.getElementById("recipe-result-panel").classList.remove("hidden");
  document.getElementById("recipe-result-title").textContent = r.name;
  document.getElementById("recipe-result-servings").textContent = `${r.servings} Serving${r.servings !== 1 ? 's' : ''}`;
  
  // Ingredients list
  const list = document.getElementById("recipe-ingredients-container");
  list.innerHTML = "";
  r.ingredients.forEach(ing => {
    const li = document.createElement("li");
    li.textContent = ing;
    list.appendChild(li);
  });
  
  // Macros details
  document.getElementById("recipe-per-cal").textContent = `${r.perServing.calories} kcal`;
  document.getElementById("recipe-per-protein").textContent = `${r.perServing.protein}g`;
  document.getElementById("recipe-per-carbs").textContent = `${r.perServing.carbs}g`;
  document.getElementById("recipe-per-fat").textContent = `${r.perServing.fat}g`;
}

function saveRecipeToBook() {
  if (!currentAnalyzedRecipe) return;
  
  if (!state.recipes) {
    state.recipes = [];
  }
  
  state.recipes.push(currentAnalyzedRecipe);
  saveState();
  renderRecipeBook();
  
  // Clear inputs & close panel
  document.getElementById("recipe-name-input").value = "";
  document.getElementById("recipe-textarea").value = "";
  document.getElementById("recipe-result-panel").classList.add("hidden");
  currentAnalyzedRecipe = null;
  
  alert("Recipe saved to book!");
}

// -------------------------------------------------------------
// AI Chatbot coach controller (AICoach)
// -------------------------------------------------------------
async function handleSendChatMessage(textMsg = null) {
  const input = document.getElementById("chat-input");
  const text = textMsg ? textMsg.trim() : input.value.trim();
  
  if (!text) return;
  
  if (!textMsg) {
    input.value = "";
  }
  
  const container = document.getElementById("chat-messages-container");
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  // Append outgoing message
  const outMsg = { sender: "outgoing", text: text, time: timeStr };
  state.chatHistory.push(outMsg);
  saveState();
  
  appendMessageUI(outMsg);
  container.scrollTop = container.scrollHeight;
  
  // Append loading typing indicator
  const typeBubble = document.createElement("div");
  typeBubble.className = "message incoming animate-fade-in typing-indicator-msg";
  typeBubble.innerHTML = `
    <div class="msg-bubble">
      <div class="spinner" style="width:20px;height:20px;border-width:2px;margin:0;"></div>
    </div>
  `;
  container.appendChild(typeBubble);
  container.scrollTop = container.scrollHeight;
  
  try {
    const coachText = await askAICoach(state.chatHistory.slice(0, -1), text);
    
    // Remove typing bubble
    const typeIndicator = container.querySelector(".typing-indicator-msg");
    if (typeIndicator) typeIndicator.remove();
    
    const inMsg = { sender: "incoming", text: coachText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    state.chatHistory.push(inMsg);
    saveState();
    
    appendMessageUI(inMsg);
    container.scrollTop = container.scrollHeight;
  } catch (err) {
    const typeIndicator = container.querySelector(".typing-indicator-msg");
    if (typeIndicator) typeIndicator.remove();
    
    alert(`Coach failed to respond: ${err.message}`);
  }
}

function appendMessageUI(msg) {
  const container = document.getElementById("chat-messages-container");
  const bubble = document.createElement("div");
  bubble.className = `message ${msg.sender} animate-fade-in`;
  
  // Simplistic Markdown parser for chatbot responses
  let cleanText = msg.text
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') // Bold
    .replace(/\*(.*?)\*/g, '<i>$1</i>')   // Italics
    .replace(/### (.*?)\n/g, '<h4>$1</h4>') // Headers H4
    .replace(/## (.*?)\n/g, '<h3>$1</h3>')  // Headers H3
    .replace(/\* (.*?)\n/g, '<li>$1</li>') // List items
    .replace(/\n\n/g, '<br><br>') // Paragraphs
    .replace(/\n/g, '<br>'); // Line breaks
    
  // Wrap list items in <ul>
  if (cleanText.includes("<li>")) {
    // Basic formatting wrapper for lists
    cleanText = cleanText.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');
  }

  bubble.innerHTML = `
    <div class="msg-bubble">
      ${cleanText}
    </div>
    <div class="msg-time">${msg.time}</div>
  `;
  
  container.appendChild(bubble);
}

function loadChatHistory() {
  const container = document.getElementById("chat-messages-container");
  container.innerHTML = "";
  
  state.chatHistory.forEach(msg => {
    appendMessageUI(msg);
  });
  
  container.scrollTop = container.scrollHeight;
}

// -------------------------------------------------------------
// Settings and Modal Controller
// -------------------------------------------------------------
function loadSettingsUI() {
  document.getElementById("api-key-input").value = state.apiKey || "";
  
  // Set Profile values
  document.getElementById("profile-name").value = state.profile.name || "User";
  document.getElementById("profile-weight").value = state.profile.weight || 75;
  document.getElementById("profile-height").value = state.profile.height || 175;
  document.getElementById("profile-age").value = state.profile.age || 28;
  document.getElementById("profile-activity").value = state.profile.activity || "1.375";
  document.getElementById("diet-preset-select").value = state.profile.dietPreset || "balanced";
  
  // Set target values
  document.getElementById("goal-calories").value = state.goals.calories || 2000;
  document.getElementById("goal-protein").value = state.goals.protein || 150;
  document.getElementById("goal-carbs").value = state.goals.carbs || 200;
  document.getElementById("goal-fat").value = state.goals.fat || 65;
  
  updateAPIStatusBadge();
}

function updateAPIStatusBadge() {
  const badge = document.getElementById("api-status");
  if (state.apiKey) {
    badge.className = "status-badge active";
    badge.innerHTML = `<span class="dot"></span> Live API Mode`;
  } else {
    badge.className = "status-badge";
    badge.innerHTML = `<span class="dot"></span> Demo Mode`;
  }
}

function applyDietPreset(presetName) {
  const currentKcal = parseInt(document.getElementById("goal-calories").value) || 2000;
  
  let pRatio = 0.30;
  let cRatio = 0.50;
  let fRatio = 0.20;
  
  if (presetName === "high-protein") {
    pRatio = 0.40; cRatio = 0.35; fRatio = 0.25;
  } else if (presetName === "keto") {
    pRatio = 0.25; cRatio = 0.05; fRatio = 0.70;
  } else if (presetName === "vegan") {
    pRatio = 0.25; cRatio = 0.55; fRatio = 0.20;
  } else if (presetName === "custom") {
    return; // Don't modify inputs automatically
  }
  
  // Compute macros: Protein = 4 kcal/g, Carbs = 4 kcal/g, Fat = 9 kcal/g
  const pGrams = Math.round((currentKcal * pRatio) / 4);
  const cGrams = Math.round((currentKcal * cRatio) / 4);
  const fGrams = Math.round((currentKcal * fRatio) / 9);
  
  document.getElementById("goal-protein").value = pGrams;
  document.getElementById("goal-carbs").value = cGrams;
  document.getElementById("goal-fat").value = fGrams;
}

function saveSettings() {
  const key = document.getElementById("api-key-input").value.trim();
  
  state.apiKey = key;
  state.profile.name = document.getElementById("profile-name").value.trim() || "User";
  state.profile.weight = parseFloat(document.getElementById("profile-weight").value) || 75;
  state.profile.height = parseFloat(document.getElementById("profile-height").value) || 175;
  state.profile.age = parseInt(document.getElementById("profile-age").value) || 28;
  state.profile.activity = document.getElementById("profile-activity").value;
  state.profile.dietPreset = document.getElementById("diet-preset-select").value;
  
  state.goals.calories = parseInt(document.getElementById("goal-calories").value) || 2000;
  state.goals.protein = parseInt(document.getElementById("goal-protein").value) || 150;
  state.goals.carbs = parseInt(document.getElementById("goal-carbs").value) || 200;
  state.goals.fat = parseInt(document.getElementById("goal-fat").value) || 65;
  
  saveState();
  renderAll();
  document.getElementById("settings-modal").classList.add("hidden");
  alert("Settings applied successfully!");
}

// Export/Import Database Functions
function exportDatabase() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `calpal_backup_${currentDate}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importDatabase(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed && parsed.goals && parsed.history) {
        state = parsed;
        saveState();
        renderAll();
        loadSettingsUI();
        loadChatHistory();
        alert("Database successfully imported!");
      } else {
        alert("Invalid file format. Import failed.");
      }
    } catch (err) {
      alert("Failed to parse JSON file: " + err.message);
    }
  };
  reader.readAsText(file);
}

function clearDatabase() {
  if (confirm("Are you sure you want to delete all calorie history, custom recipes, and chatbot history? This action cannot be undone.")) {
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    preseedHistoryData();
    saveState();
    renderAll();
    loadSettingsUI();
    loadChatHistory();
    alert("Database cleared and reset to factory defaults.");
  }
}

// -------------------------------------------------------------
// Tab Router Navigation
// -------------------------------------------------------------
function switchTab(tabId) {
  // Hide all sections
  document.querySelectorAll(".tab-pane").forEach(pane => pane.classList.remove("active"));
  // Remove active from buttons
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  
  // Show target
  const targetPane = document.getElementById(`tab-${tabId}`);
  if (targetPane) targetPane.classList.add("active");
  
  // Update sidebar buttons
  const activeBtn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
  if (activeBtn) activeBtn.classList.add("active");
  
  // Specific tab loaded triggers
  if (tabId === "dashboard") {
    renderAll(); // Redraw chart
  } else if (tabId === "coach") {
    loadChatHistory();
  }
}

// -------------------------------------------------------------
// Bootstrapping App & Register Event Listeners
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  // Initial draw
  lucide.createIcons();
  renderAll();
  loadSettingsUI();
  
  // 1. Sidebar Tab router wireup
  document.querySelectorAll(".sidebar .nav-btn[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      switchTab(tab);
    });
  });
  
  // 2. Settings Modal Toggle
  const settingsModal = document.getElementById("settings-modal");
  document.getElementById("open-settings-btn").addEventListener("click", () => {
    loadSettingsUI();
    settingsModal.classList.remove("hidden");
  });
  document.getElementById("close-settings-btn").addEventListener("click", () => {
    settingsModal.classList.add("hidden");
  });
  document.getElementById("save-settings-btn").addEventListener("click", saveSettings);
  
  // Click overlay to close settings
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.add("hidden");
    }
  });

  // Toggle API Key visibility
  let keyVisible = false;
  document.getElementById("toggle-key-visibility-btn").addEventListener("click", () => {
    const input = document.getElementById("api-key-input");
    const icon = document.getElementById("key-visibility-icon");
    keyVisible = !keyVisible;
    if (keyVisible) {
      input.type = "text";
      icon.setAttribute("data-lucide", "eye-off");
    } else {
      input.type = "password";
      icon.setAttribute("data-lucide", "eye");
    }
    lucide.createIcons();
  });

  // Settings: Diet preset trigger
  document.getElementById("diet-preset-select").addEventListener("change", (e) => {
    applyDietPreset(e.target.value);
  });
  
  // Settings: Database actions
  document.getElementById("export-db-btn").addEventListener("click", exportDatabase);
  
  const importFile = document.getElementById("import-db-file");
  document.getElementById("import-db-trigger-btn").addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", importDatabase);
  
  document.getElementById("clear-db-btn").addEventListener("click", clearDatabase);

  // 3. Date selection arrow buttons
  document.getElementById("prev-day-btn").addEventListener("click", () => {
    const curr = new Date(currentDate);
    curr.setDate(curr.getDate() - 1);
    currentDate = getFormattedDate(curr);
    renderAll();
  });
  
  document.getElementById("next-day-btn").addEventListener("click", () => {
    const curr = new Date(currentDate);
    curr.setDate(curr.getDate() + 1);
    currentDate = getFormattedDate(curr);
    renderAll();
  });

  // 4. Mini trackers logs
  // Water Tracker Cups
  document.getElementById("add-water-btn").addEventListener("click", () => {
    const data = getDayData(currentDate);
    data.water = (data.water || 0) + 1;
    saveState();
    renderAll();
  });
  
  // Caffeine Tracker
  document.querySelectorAll(".caffeine-controls button").forEach(btn => {
    btn.addEventListener("click", () => {
      const mg = parseInt(btn.getAttribute("data-mg"));
      const data = getDayData(currentDate);
      data.caffeine = (data.caffeine || 0) + mg;
      saveState();
      renderAll();
    });
  });

  // 5. Dashboard Action Button Redirect
  document.getElementById("go-to-log-tab-btn").addEventListener("click", () => {
    switchTab("ailog");
  });

  // 6. Trends Chart Tabs Trigger
  document.querySelectorAll(".trend-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".trend-tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeTrendTab = btn.getAttribute("data-trend");
      drawTrendsChart();
    });
  });

  // 7. AI Logger Forms Trigger
  document.getElementById("analyze-food-btn").addEventListener("click", handleAnalyzeFood);
  document.getElementById("save-review-btn").addEventListener("click", saveReviewLogs);
  document.getElementById("cancel-review-btn").addEventListener("click", () => {
    document.getElementById("review-panel").classList.add("hidden");
    currentParsedItems = [];
  });
  
  // Suggestion tags helper
  document.querySelectorAll(".suggestion-tag").forEach(tag => {
    tag.addEventListener("click", () => {
      // Remove quotes from prompt
      document.getElementById("freestyle-textarea").value = tag.textContent.replace(/"/g, "");
    });
  });

  // 8. Recipe Analyzer Forms Trigger
  document.getElementById("analyze-recipe-btn").addEventListener("click", handleAnalyzeRecipe);
  document.getElementById("save-recipe-book-btn").addEventListener("click", saveRecipeToBook);
  document.getElementById("discard-recipe-btn").addEventListener("click", () => {
    document.getElementById("recipe-result-panel").classList.add("hidden");
    currentAnalyzedRecipe = null;
  });
  document.getElementById("log-recipe-serving-btn").addEventListener("click", () => {
    if (currentAnalyzedRecipe) {
      logRecipeServingDirectly(currentAnalyzedRecipe);
      document.getElementById("recipe-result-panel").classList.add("hidden");
      currentAnalyzedRecipe = null;
    }
  });

  // 9. AI Coach Chat Forms Trigger
  document.getElementById("chat-send-btn").addEventListener("click", () => handleSendChatMessage());
  document.getElementById("chat-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      handleSendChatMessage();
    }
  });
  
  // Clear chat log
  document.getElementById("clear-chat-btn").addEventListener("click", () => {
    if (confirm("Reset chat history with Coach?")) {
      state.chatHistory = [DEFAULT_STATE.chatHistory[0]];
      saveState();
      loadChatHistory();
    }
  });
  
  // Chat suggestions handler
  document.querySelectorAll(".chat-suggest-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const text = btn.textContent.replace(/"/g, "");
      handleSendChatMessage(text);
    });
  });
});
