const express = require("express");
const Recipe = require("../models/Recipe");
const { requireAuth, optionalAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/recipes — paginated, search, filter by tags
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 12, search, tags, sort = "newest" } = req.query;
    const query = {};

    if (search) {
      query.$text = { $search: search };
    }

    if (tags) {
      const tagList = tags.split(",").map((t) => t.trim().toLowerCase());
      query.tags = { $in: tagList };
    }

    const sortOption =
      sort === "alpha" ? { title: 1 } : sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [recipes, total] = await Promise.all([
      Recipe.find(query).sort(sortOption).skip(skip).limit(parseInt(limit)),
      Recipe.countDocuments(query),
    ]);

    res.json({
      recipes,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/recipes/:id
router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: "Recipe not found" });
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/recipes
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, yield: servings, ingredients, instructions, tags, prepTime, cookTime, imageUrl } =
      req.body;

    const recipe = await Recipe.create({
      title,
      yield: servings,
      ingredients,
      instructions,
      tags: tags || [],
      prepTime: prepTime || 0,
      cookTime: cookTime || 0,
      imageUrl: imageUrl || "",
      createdBy: req.user.id,
    });

    // Macro auto-calculation would hook in here (Phase 4)

    res.status(201).json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/recipes/:id
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    if (recipe.createdBy && recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const updates = req.body;
    Object.assign(recipe, updates);
    await recipe.save();

    res.json(recipe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/recipes/:id
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    if (recipe.createdBy && recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await recipe.deleteOne();
    res.json({ message: "Recipe deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
