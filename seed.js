require("dotenv").config();
const mongoose = require("mongoose");
const Recipe = require("./models/Recipe");

const seedRecipes = [
  {
    title: "Chicken Stir-Fry",
    yield: 2,
    ingredients: [
      { name: "olive oil", amount: 30, unit: "g", raw: "30g olive oil" },
      { name: "chicken breast", amount: 200, unit: "g", raw: "200g chicken breast" },
      { name: "broccoli florets", amount: 500, unit: "g", raw: "500g broccoli florets" },
      { name: "red bell pepper", amount: 250, unit: "g", raw: "250g red bell pepper" },
      { name: "soy sauce", amount: 60, unit: "g", raw: "60g soy sauce" },
      { name: "garlic", amount: 10, unit: "g", raw: "10g garlic" },
      { name: "ginger", amount: 5, unit: "g", raw: "5g ginger" },
    ],
    instructions: [
      "Heat olive oil in a wok over high heat.",
      "Cut chicken into bite-sized pieces and stir-fry until golden, about 5 minutes.",
      "Add garlic and ginger, cook 30 seconds.",
      "Add broccoli and bell pepper, stir-fry 3-4 minutes.",
      "Pour in soy sauce, toss to coat, and serve.",
    ],
    tags: ["protein", "quick", "asian"],
    prepTime: 10,
    cookTime: 15,
  },
  {
    title: "Veggie Omelette",
    yield: 1,
    ingredients: [
      { name: "large eggs", amount: 100, unit: "g", raw: "100g large eggs" },
      { name: "diced onion", amount: 40, unit: "g", raw: "40g diced onion" },
      { name: "diced tomato", amount: 50, unit: "g", raw: "50g diced tomato" },
      { name: "spinach leaves", amount: 20, unit: "g", raw: "20g spinach leaves" },
      { name: "olive oil", amount: 15, unit: "g", raw: "15g olive oil" },
      { name: "small corn tortillas", amount: 150, unit: "g", raw: "150g small corn tortillas" },
      { name: "salt and pepper", amount: 3, unit: "g", raw: "3g Salt and pepper (to taste)" },
    ],
    instructions: [
      "Whisk eggs with salt and pepper.",
      "Heat olive oil in a non-stick pan over medium heat.",
      "Saute onion until translucent, about 2 minutes.",
      "Add tomato and spinach, cook 1 minute.",
      "Pour in eggs, tilt pan to spread evenly.",
      "Cook until set, fold in half, and serve with warmed corn tortillas.",
    ],
    tags: ["vegetarian", "breakfast", "quick"],
    prepTime: 5,
    cookTime: 8,
  },
  {
    title: "Overnight Oats",
    yield: 4,
    ingredients: [
      { name: "rolled oats", amount: 160, unit: "g", raw: "160g rolled oats" },
      { name: "almond milk", amount: 1000, unit: "g", raw: "1000g almond milk" },
      { name: "chia seeds", amount: 70, unit: "g", raw: "70g chia seeds" },
      { name: "honey", amount: 60, unit: "g", raw: "60g honey" },
      { name: "blueberries", amount: 300, unit: "g", raw: "300g blueberries" },
    ],
    instructions: [
      "Combine oats, almond milk, chia seeds, and honey in a large bowl.",
      "Stir well, cover, and refrigerate overnight (at least 6 hours).",
      "Divide into 4 jars or bowls.",
      "Top with fresh blueberries and serve cold.",
    ],
    tags: ["breakfast", "meal-prep", "vegetarian", "no-cook"],
    prepTime: 5,
    cookTime: 0,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/recipely");
    console.log("Connected to MongoDB");

    const count = await Recipe.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} recipes. Skipping seed.`);
    } else {
      await Recipe.insertMany(seedRecipes);
      console.log(`Seeded ${seedRecipes.length} recipes.`);
    }

    await mongoose.disconnect();
    console.log("Done.");
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

seed();
