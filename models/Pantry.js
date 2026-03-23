const mongoose = require("mongoose");

const pantryIngredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    amount: { type: Number, default: 0 },
    unit: { type: String, default: "" },
    category: {
      type: String,
      enum: ["produce", "protein", "dairy", "grains", "spices", "oils", "other"],
      default: "other",
    },
  },
  { _id: true }
);

const pantrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  ingredients: [pantryIngredientSchema],
});

module.exports = mongoose.model("Pantry", pantrySchema);
