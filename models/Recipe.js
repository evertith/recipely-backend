const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    amount: { type: Number, default: 0 },
    unit: { type: String, default: "" },
    raw: { type: String, default: "" },
  },
  { _id: false }
);

const macrosSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    perServing: { type: Boolean, default: true },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  yield: { type: Number, required: true },
  ingredients: [ingredientSchema],
  instructions: [String],
  tags: [String],
  prepTime: { type: Number, default: 0 },
  cookTime: { type: Number, default: 0 },
  imageUrl: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  isGenerated: { type: Boolean, default: false },
  macros: { type: macrosSchema, default: () => ({}) },
  createdAt: { type: Date, default: Date.now },
});

recipeSchema.index({ title: "text" });
recipeSchema.index({ tags: 1 });

module.exports = mongoose.model("Recipe", recipeSchema);
