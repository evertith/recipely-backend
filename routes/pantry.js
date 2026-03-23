const express = require("express");
const Pantry = require("../models/Pantry");
const Recipe = require("../models/Recipe");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/pantry
router.get("/", requireAuth, async (req, res) => {
  try {
    let pantry = await Pantry.findOne({ userId: req.user.id });
    if (!pantry) {
      pantry = await Pantry.create({ userId: req.user.id, ingredients: [] });
    }
    res.json(pantry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/pantry — add ingredient
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, amount, unit, category } = req.body;
    if (!name) return res.status(400).json({ error: "Ingredient name required" });

    let pantry = await Pantry.findOne({ userId: req.user.id });
    if (!pantry) {
      pantry = await Pantry.create({ userId: req.user.id, ingredients: [] });
    }

    pantry.ingredients.push({
      name: name.toLowerCase(),
      amount: amount || 0,
      unit: unit || "",
      category: category || "other",
    });
    await pantry.save();
    res.json(pantry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/pantry/:id — update ingredient
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const pantry = await Pantry.findOne({ userId: req.user.id });
    if (!pantry) return res.status(404).json({ error: "Pantry not found" });

    const item = pantry.ingredients.id(req.params.id);
    if (!item) return res.status(404).json({ error: "Ingredient not found" });

    if (req.body.amount !== undefined) item.amount = req.body.amount;
    if (req.body.unit) item.unit = req.body.unit;
    if (req.body.category) item.category = req.body.category;

    await pantry.save();
    res.json(pantry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/pantry/:id — remove ingredient
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const pantry = await Pantry.findOne({ userId: req.user.id });
    if (!pantry) return res.status(404).json({ error: "Pantry not found" });

    pantry.ingredients.pull({ _id: req.params.id });
    await pantry.save();
    res.json(pantry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/pantry/matches — find recipes matching pantry ingredients
router.get("/matches", requireAuth, async (req, res) => {
  try {
    const pantry = await Pantry.findOne({ userId: req.user.id });
    if (!pantry || pantry.ingredients.length === 0) {
      return res.json({ matches: [] });
    }

    const pantryNames = pantry.ingredients.map((i) => i.name.toLowerCase());
    const recipes = await Recipe.find({});

    const matches = recipes
      .map((recipe) => {
        const recipeIngredients = recipe.ingredients.map((i) => i.name.toLowerCase());
        const matched = recipeIngredients.filter((name) =>
          pantryNames.some(
            (pn) => name.includes(pn) || pn.includes(name)
          )
        );
        const percentage = Math.round((matched.length / recipeIngredients.length) * 100);
        return { recipe, matchPercentage: percentage, matchedCount: matched.length };
      })
      .filter((m) => m.matchPercentage > 0)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json({ matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
