const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = "claude-sonnet-4-20250514";

async function chat(systemPrompt, messages, { temperature = 0.7 } = {}) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    temperature,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  return response.content[0].text;
}

async function classify(query) {
  const systemPrompt = `Given this user query about food/cooking, classify it into exactly one category:
- "creative": The user wants recipe ideas, meal suggestions, or creative cooking help. No factual precision needed.
- "nutrition": The user is asking about calories, macros, protein, carbs, fat, dietary info, or nutritional content of foods.
- "technique": The user is asking about cooking methods, ingredient substitutions, food science, or culinary knowledge.
- "pantry": The user wants to ADD, stock, or put specific ingredients into their pantry. They are telling you items they have or want tracked.

Respond with only the category name, nothing else.`;

  const response = await chat(systemPrompt, [{ role: "user", content: query }], {
    temperature: 0.1,
  });

  const category = response.trim().toLowerCase();
  if (["creative", "nutrition", "technique", "pantry"].includes(category)) {
    return category;
  }
  return "creative";
}

module.exports = { chat, classify, MODEL };
