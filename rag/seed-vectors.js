require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");
const { getOrCreateCollection } = require("./chroma");
const { embedBatch } = require("../services/embeddings");

async function seedNutrition() {
  console.log("Loading USDA nutrition data...");
  const data = JSON.parse(
    fs.readFileSync(path.join(__dirname, "data", "usda-foundation-foods.json"), "utf-8")
  );
  console.log(`Found ${data.length} food entries`);

  const collection = await getOrCreateCollection("nutrition_collection");

  // Check if already seeded
  const existing = await collection.count();
  if (existing > 0) {
    console.log(`nutrition_collection already has ${existing} entries, skipping.`);
    return;
  }

  const batchSize = 50;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);

    const documents = batch.map(
      (food) =>
        `${food.name}: ${food.calories} kcal, ${food.protein}g protein, ${food.carbs}g carbs, ${food.fat}g fat, ${food.fiber}g fiber per ${food.servingSize}`
    );

    const ids = batch.map((_, j) => `nutrition_${i + j}`);
    const metadatas = batch.map((food) => ({
      category: food.category,
      servingSize: food.servingSize,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      fiber: food.fiber,
    }));

    console.log(`Embedding nutrition batch ${i / batchSize + 1}/${Math.ceil(data.length / batchSize)}...`);
    const embeddings = await embedBatch(documents, batchSize);

    await collection.add({ ids, documents, embeddings, metadatas });
  }

  const count = await collection.count();
  console.log(`nutrition_collection: ${count} entries seeded.`);
}

async function seedCulinaryKnowledge() {
  console.log("Loading culinary knowledge data...");
  const data = JSON.parse(
    fs.readFileSync(path.join(__dirname, "data", "culinary-knowledge.json"), "utf-8")
  );
  console.log(`Found ${data.length} knowledge entries`);

  const collection = await getOrCreateCollection("culinary_knowledge_collection");

  const existing = await collection.count();
  if (existing > 0) {
    console.log(`culinary_knowledge_collection already has ${existing} entries, skipping.`);
    return;
  }

  const batchSize = 50;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);

    const documents = batch.map((entry) => `${entry.title}: ${entry.content}`);
    const ids = batch.map((_, j) => `culinary_${i + j}`);
    const metadatas = batch.map((entry) => ({
      category: entry.category,
      tags: (entry.tags || []).join(","),
    }));

    console.log(`Embedding culinary batch ${i / batchSize + 1}/${Math.ceil(data.length / batchSize)}...`);
    const embeddings = await embedBatch(documents, batchSize);

    await collection.add({ ids, documents, embeddings, metadatas });
  }

  const count = await collection.count();
  console.log(`culinary_knowledge_collection: ${count} entries seeded.`);
}

async function main() {
  console.log("=== Recipely Vector Store Seeding ===\n");

  try {
    await seedNutrition();
    console.log("");
    await seedCulinaryKnowledge();
    console.log("\nSeeding complete!");
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

main();
