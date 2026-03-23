const { ChromaClient } = require("chromadb");

let client = null;

function getClient() {
  if (!client) {
    client = new ChromaClient({
      path: process.env.CHROMA_URL || "http://localhost:8000",
    });
  }
  return client;
}

async function getOrCreateCollection(name) {
  const chromaClient = getClient();
  return chromaClient.getOrCreateCollection({ name });
}

async function queryCollection(collectionName, queryEmbedding, nResults = 5) {
  const collection = await getOrCreateCollection(collectionName);
  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults,
  });
  return results;
}

module.exports = { getClient, getOrCreateCollection, queryCollection };
