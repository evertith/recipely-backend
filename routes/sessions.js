const express = require("express");
const MealSession = require("../models/MealSession");
const Recipe = require("../models/Recipe");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// POST /api/sessions — create new session
router.post("/", requireAuth, async (req, res) => {
  try {
    let code;
    let exists = true;
    while (exists) {
      code = generateCode();
      exists = await MealSession.findOne({ code });
    }

    const session = await MealSession.create({
      code,
      participants: [req.user.id],
      status: "waiting",
    });

    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/:code
router.get("/:code", requireAuth, async (req, res) => {
  try {
    const session = await MealSession.findOne({ code: req.params.code.toUpperCase() });
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions/:code/save — save a generated meal as a Recipe
router.post("/:code/save", requireAuth, async (req, res) => {
  try {
    const session = await MealSession.findOne({ code: req.params.code.toUpperCase() });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const { mealIndex } = req.body;
    const meal = session.generatedMeals[mealIndex];
    if (!meal) return res.status(400).json({ error: "Invalid meal index" });

    const recipe = await Recipe.create({
      title: meal.title,
      yield: meal.servings || 2,
      ingredients: (meal.ingredients || []).map((ing) => ({
        name: typeof ing === "string" ? ing : ing.name,
        amount: typeof ing === "string" ? 0 : ing.amount || 0,
        unit: typeof ing === "string" ? "" : ing.unit || "",
        raw: typeof ing === "string" ? ing : ing.raw || `${ing.amount || ""}${ing.unit || ""} ${ing.name}`,
      })),
      instructions: meal.instructions || [],
      tags: ["ai-generated"],
      createdBy: req.user.id,
      isGenerated: true,
    });

    res.status(201).json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
