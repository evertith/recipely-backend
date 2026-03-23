const mongoose = require("mongoose");

const sessionIngredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    amount: { type: String, default: "" },
  },
  { _id: true }
);

const mealSessionSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  ingredients: [sessionIngredientSchema],
  generatedMeals: [{ type: mongoose.Schema.Types.Mixed }],
  status: {
    type: String,
    enum: ["waiting", "active", "generating", "complete"],
    default: "waiting",
  },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
});

mealSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("MealSession", mealSessionSchema);
