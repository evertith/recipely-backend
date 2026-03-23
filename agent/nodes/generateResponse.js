const { chat } = require("../../services/claude");

async function generateResponse(state) {
  let systemPrompt;

  if (state.ragContext) {
    systemPrompt = `You are Recipely's AI chef assistant. Answer the user's question using the provided context.
If nutritional data is provided, cite specific numbers from it — do not estimate or guess.
If culinary knowledge is provided, ground your answer in it.
Be helpful, concise, and friendly.

${state.ragContext}`;
  } else {
    systemPrompt = `You are Recipely's AI chef assistant. You are creative, knowledgeable, and friendly.
Help with recipe ideas, meal suggestions, and cooking advice.
When generating recipes, include: title, servings, ingredient list, and step-by-step instructions.
Be creative but practical.`;
  }

  const response = await chat(systemPrompt, [{ role: "user", content: state.query }]);
  return { response };
}

module.exports = { generateResponse };
