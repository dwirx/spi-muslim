import { db } from "../db/index.ts";
import { createBooksTable, createHadithsTable, createHadithsIndex } from "../db/schema.ts";

console.log("Setting up database...");

try {
  console.log("Creating books table...");
  db.run(createBooksTable);

  console.log("Creating hadiths table...");
  db.run(createHadithsTable);

  console.log("Creating hadiths index...");
  db.run(createHadithsIndex);

  console.log("Database setup complete!");
} catch (error) {
  console.error("Error setting up database:", error);
  process.exit(1);
}
