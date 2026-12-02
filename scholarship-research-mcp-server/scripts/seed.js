import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDatabase } from "../src/db.js";
import { Scholarship } from "../src/models/Scholarship.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSeed() {
  console.log("Starting idempotent scholarship seed into MongoDB Atlas...");
  await connectDatabase();

  const dataPath = path.resolve(__dirname, "../data/scholarships.json");
  const rawData = await fs.readFile(dataPath, "utf-8");
  const scholarshipsData = JSON.parse(rawData);

  // Upsert by title to prevent duplicates while preserving existing _ids and saved references
  const operations = scholarshipsData.map((item) => ({
    updateOne: {
      filter: { title: item.title },
      update: { $set: item },
      upsert: true,
    },
  }));

  const result = await Scholarship.bulkWrite(operations);
  console.log(
    `✓ Seed complete: ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`
  );

  const allScholarships = await Scholarship.find({}).sort({ createdAt: -1 });
  console.log(`\nLoaded scholarships (${allScholarships.length} total):`);
  allScholarships.forEach((s, idx) => {
    console.log(
      ` ${idx + 1}. [${s.fieldsOfStudy.join(", ")}] ${s.title} ($${s.amountMin} - $${s.amountMax} ${s.currency})`
    );
  });

  process.exit(0);
}

runSeed().catch((error) => {
  console.error("Error during seed:", error);
  process.exit(1);
});