const { chat } = require("../../services/claude");
const Pantry = require("../../models/Pantry");

const CATEGORIES = ["produce", "protein", "dairy", "grains", "spices", "oils", "other"];

async function pantryAction(state) {
  if (!state.userId) {
    return { response: "I need you to be logged in to add items to your pantry.", addedItems: [] };
  }

  // Ask Claude to extract ingredient names and categorize them
  const extractPrompt = `Extract the ingredient names the user wants to add to their pantry from this message. For each ingredient, assign a category from this list: ${CATEGORIES.join(", ")}.

Respond with ONLY a JSON array of objects like: [{"name": "chicken breast", "category": "protein"}, {"name": "olive oil", "category": "oils"}]
If the user isn't clearly asking to add specific items, return an empty array [].`;

  const extracted = await chat(extractPrompt, [{ role: "user", content: state.query }], {
    temperature: 0.1,
  });

  let items = [];
  try {
    const jsonStr = extracted.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    items = JSON.parse(jsonStr);
  } catch {
    return { response: "I couldn't figure out which items to add. Could you list the ingredients you'd like to add to your pantry?", addedItems: [] };
  }

  if (items.length === 0) {
    return { response: "I didn't find any specific ingredients to add. Tell me what you'd like to stock your pantry with!", addedItems: [] };
  }

  // Add to pantry
  let pantry = await Pantry.findOne({ userId: state.userId });
  if (!pantry) {
    pantry = await Pantry.create({ userId: state.userId, ingredients: [] });
  }

  const added = [];
  for (const item of items) {
    const name = (item.name || "").toLowerCase().trim();
    if (!name) continue;
    const category = CATEGORIES.includes(item.category) ? item.category : "other";

    // Skip duplicates
    const exists = pantry.ingredients.some((i) => i.name === name);
    if (exists) continue;

    pantry.ingredients.push({ name, amount: 0, unit: "", category });
    added.push(name);
  }

  if (added.length > 0) {
    await pantry.save();
  }

  const skipped = items.length - added.length;
  let response;
  if (added.length > 0) {
    response = `Added ${added.length} item${added.length > 1 ? "s" : ""} to your pantry: **${added.join(", ")}**.`;
    if (skipped > 0) response += ` (${skipped} already in your pantry)`;
  } else {
    response = "All of those items are already in your pantry!";
  }

  return { response, addedItems: added };
}

module.exports = { pantryAction };
