export const createBooksTable = `
CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  slug TEXT UNIQUE,
  total INTEGER
);
`;

export const createHadithsTable = `
CREATE TABLE IF NOT EXISTS hadiths (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id INTEGER,
  number INTEGER,
  arab TEXT,
  id_text TEXT,
  FOREIGN KEY (book_id) REFERENCES books(id)
);
`;

export const createHadithsIndex = `
CREATE INDEX IF NOT EXISTS idx_hadiths_book_number ON hadiths(book_id, number);
`;
