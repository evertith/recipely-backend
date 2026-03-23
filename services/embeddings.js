// Embedding service — uses Voyage AI, falls back to simple TF-IDF-like approach

let voyageClient = null;

async function getVoyageClient() {
  if (voyageClient) return voyageClient;
  if (!process.env.VOYAGE_API_KEY) return null;

  try {
    const { VoyageAIClient } = require("voyageai");
    voyageClient = new VoyageAIClient({ apiKey: process.env.VOYAGE_API_KEY });
    return voyageClient;
  } catch {
    console.warn("Voyage AI not available, using fallback embeddings");
    return null;
  }
}

// Simple hash-based fallback embeddings (not great quality, but works offline)
function fallbackEmbed(text) {
  const dim = 384;
  const vec = new Array(dim).fill(0);
  const words = text.toLowerCase().split(/\s+/);
  for (const word of words) {
    for (let i = 0; i < word.length; i++) {
      const idx = (word.charCodeAt(i) * (i + 1) * 31) % dim;
      vec[idx] += 1.0 / words.length;
    }
  }
  // Normalize
  const mag = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (mag > 0) {
    for (let i = 0; i < dim; i++) vec[i] /= mag;
  }
  return vec;
}

async function embed(text) {
  const client = await getVoyageClient();
  if (client) {
    const result = await client.embed({
      input: [text],
      model: "voyage-3",
    });
    return result.data[0].embedding;
  }
  return fallbackEmbed(text);
}

async function embedBatch(texts, batchSize = 50) {
  const client = await getVoyageClient();
  const allEmbeddings = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    if (client) {
      const result = await client.embed({
        input: batch,
        model: "voyage-3",
      });
      allEmbeddings.push(...result.data.map((d) => d.embedding));
    } else {
      allEmbeddings.push(...batch.map(fallbackEmbed));
    }

    // Rate limit pause between batches
    if (i + batchSize < texts.length) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  return allEmbeddings;
}

module.exports = { embed, embedBatch };
