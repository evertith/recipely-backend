const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { runChefAssistant } = require("../agent/graph");

const router = express.Router();

// POST /api/ai/chat
router.post("/chat", requireAuth, async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const result = await runChefAssistant(message, context, null, req.user.id);
    res.json(result);
  } catch (err) {
    console.error("AI chat error:", err);
    res.status(500).json({ error: "AI service unavailable" });
  }
});

// POST /api/ai/generate-meal — used by meal sessions
router.post("/generate-meal", requireAuth, async (req, res) => {
  try {
    const { ingredients } = req.body;
    if (!ingredients || ingredients.length === 0) {
      return res.status(400).json({ error: "Ingredients are required" });
    }

    const ingredientList = ingredients.map((i) => `${i.amount || ""} ${i.name}`.trim()).join("\n");
    const prompt = `Given ONLY the following ingredients, suggest 1-3 meals that can be made. For each meal provide: title, servings estimate, list of ingredients used, and step-by-step instructions. Be creative but realistic — don't require ingredients not in the list.\n\nAvailable ingredients:\n${ingredientList}\n\nRespond with a JSON array of meal objects with keys: title, servings, ingredients (array of strings), instructions (array of strings).`;

    const result = await runChefAssistant(prompt, null, "creative");
    res.json(result);
  } catch (err) {
    console.error("Meal generation error:", err);
    res.status(500).json({ error: "AI service unavailable" });
  }
});

module.exports = router;
