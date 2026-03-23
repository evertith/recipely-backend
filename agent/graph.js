const { StateGraph, END } = require("@langchain/langgraph");
const { AgentState } = require("./state");
const { classifyQuery } = require("./nodes/classifyQuery");
const { nutritionRag } = require("./nodes/nutritionRag");
const { techniqueRag } = require("./nodes/techniqueRag");
const { creativeLlm } = require("./nodes/creativeLlm");
const { generateResponse } = require("./nodes/generateResponse");
const { pantryAction } = require("./nodes/pantryAction");

function buildGraph() {
  const graph = new StateGraph(AgentState)
    .addNode("classify", classifyQuery)
    .addNode("nutritionRag", nutritionRag)
    .addNode("techniqueRag", techniqueRag)
    .addNode("creativeLlm", creativeLlm)
    .addNode("generate", generateResponse)
    .addNode("pantryAction", pantryAction)
    .addEdge("__start__", "classify")
    .addConditionalEdges("classify", (state) => {
      if (state.queryType === "pantry") return "pantryAction";
      if (state.queryType === "nutrition") return "nutritionRag";
      if (state.queryType === "technique") return "techniqueRag";
      return "creativeLlm";
    })
    .addEdge("nutritionRag", "generate")
    .addEdge("techniqueRag", "generate")
    .addEdge("creativeLlm", "generate")
    .addEdge("pantryAction", END)
    .addEdge("generate", END);

  return graph.compile();
}

let compiledGraph = null;

function getGraph() {
  if (!compiledGraph) {
    compiledGraph = buildGraph();
  }
  return compiledGraph;
}

async function runChefAssistant(query, context, forceType = null, userId = null) {
  const graph = getGraph();
  const fullQuery = context ? `Context: ${context}\n\nQuestion: ${query}` : query;

  const result = await graph.invoke({
    query: fullQuery,
    forceType,
    userId,
  });

  return {
    response: result.response,
    queryType: result.queryType,
    addedItems: result.addedItems || null,
  };
}

module.exports = { runChefAssistant };
