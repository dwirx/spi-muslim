import { db } from "../db/index.ts";
import { join } from "path";
import { existsSync } from "fs";

// Import schema creation statements from schema.ts
// Since schema.ts exports strings, we can run them directly
import { createBooksTable, createHadithsTable, createHadithsIndex } from "../db/schema.ts";

async function seed() {
  console.log("🌱 Starting seed process...");

  // Initialize Schema
  console.log("📦 Initializing schema...");
  db.run(createBooksTable);
  db.run(createHadithsTable);
  db.run(createHadithsIndex);

  // Path to legacy data
  const legacyDataPath = join(import.meta.dir, "../../../hadis-api/src/data");
  const listPath = join(legacyDataPath, "list.json");

  if (!existsSync(listPath)) {
    console.error(`❌ Could not find list.json at ${listPath}`);
    process.exit(1);
  }

  // Read list.json
  console.log(`📖 Reading book list from ${listPath}...`);
  const booksFile = Bun.file(listPath);
  const books = await booksFile.json();

  console.log(`📚 Found ${books.length} books to import.`);

  // Prepare statements
  const insertBook = db.prepare("INSERT INTO books (name, slug, total) VALUES ($name, $slug, $total) RETURNING id");
  const insertHadith = db.prepare("INSERT INTO hadiths (book_id, number, arab, id_text) VALUES ($book_id, $number, $arab, $id_text)");

  let totalHadiths = 0;

  for (const book of books) {
    console.log(`\nProcessing ${book.name} (${book.slug})...`);

    // Check if book already exists (optional, but good for re-runs if unique constraint hits)
    // Actually, slug is unique, so we should handle that or just let it fail/ignore.
    // For a clean seed, we assume empty db or we might want to clean up first.
    // For simplicity, let's wrap in try-catch or just proceed.
    // The instructions imply a fresh migration logic, so let's try to insert.

    let bookId: number | bigint;
    try {
        const result = insertBook.get({
            $name: book.name,
            $slug: book.slug,
            $total: book.total
        }) as { id: number | bigint };
        bookId = result.id;
    } catch (e: any) {
        if (e.message.includes("UNIQUE constraint failed")) {
            console.log(`   Book ${book.name} already exists. Skipping insertion.`);
            const existing = db.query("SELECT id FROM books WHERE slug = $slug").get({ $slug: book.slug }) as { id: number };
            bookId = existing.id;
        } else {
            throw e;
        }
    }

    // Read hadiths for this book
    const hadithPath = join(legacyDataPath, `${book.slug}.json`);
    if (!existsSync(hadithPath)) {
        console.warn(`   ⚠️ File not found: ${hadithPath}`);
        continue;
    }

    const hadithFile = Bun.file(hadithPath);
    // Some files might be large, streaming or just reading json is fine for Bun
    const hadiths = await hadithFile.json();
    console.log(`   Importing ${hadiths.length} hadiths...`);

    // Use transaction for batch insert
    const insertMany = db.transaction((hadithsList: any[]) => {
        for (const hadith of hadithsList) {
            insertHadith.run({
                $book_id: bookId,
                $number: hadith.number,
                $arab: hadith.arab,
                $id_text: hadith.id // Mapping 'id' from JSON to 'id_text' column
            });
        }
    });

    insertMany(hadiths);
    totalHadiths += hadiths.length;
    console.log(`   ✅ Done.`);
  }

  console.log(`\n🎉 Seed completed! Inserted ${totalHadiths} hadiths across ${books.length} books.`);
}

seed().catch(console.error);
