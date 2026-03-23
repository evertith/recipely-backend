const { embed } = require("../../services/embeddings");
const { queryCollection } = require("../../rag/chroma");

async function nutritionRag(state) {
  try {
    const queryEmbedding = await embed(state.query);
    const results = await queryCollection("nutrition_collection", queryEmbedding, 5);

    if (results.documents && results.documents[0] && results.documents[0].length > 0) {
      const context = results.documents[0]
        .map((doc, i) => `${i + 1}. ${doc}`)
        .join("\n");
      return { ragContext: `USDA Nutrition Data:\n${context}` };
    }
  } catch (err) {
    console.error("Nutrition RAG error:", err.message);
  }

  return { ragContext: null };
}

module.exports = { nutritionRag };
