// LangGraph state schema for the Recipe Agent
// The state flows through: classify -> route -> (rag/creative) -> generate -> return

const { Annotation } = require("@langchain/langgraph");

const AgentState = Annotation.Root({
  query: Annotation({ reducer: (_, v) => v, default: () => "" }),
  queryType: Annotation({ reducer: (_, v) => v, default: () => null }),
  ragContext: Annotation({ reducer: (_, v) => v, default: () => null }),
  response: Annotation({ reducer: (_, v) => v, default: () => null }),
  forceType: Annotation({ reducer: (_, v) => v, default: () => null }),
  userId: Annotation({ reducer: (_, v) => v, default: () => null }),
  addedItems: Annotation({ reducer: (_, v) => v, default: () => null }),
});

module.exports = { AgentState };
