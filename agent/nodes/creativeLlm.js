// Creative path — no RAG retrieval, direct to response generation
async function creativeLlm(state) {
  return { ragContext: null };
}

module.exports = { creativeLlm };
