const { classify } = require("../../services/claude");

async function classifyQuery(state) {
  // If a type is forced (e.g., from meal generation), skip classification
  if (state.forceType) {
    return { queryType: state.forceType };
  }

  const queryType = await classify(state.query);
  return { queryType };
}

module.exports = { classifyQuery };
