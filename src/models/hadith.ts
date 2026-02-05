import { db } from "../db/index.ts";

export interface Hadith {
  id: number;
  book_id: number;
  number: number;
  arab: string;
  id_text: string;
}

const getHadithsByBookQuery = db.prepare<Hadith, [number, number, number]>(
  "SELECT * FROM hadiths WHERE book_id = ? LIMIT ? OFFSET ?"
);
const getHadithQuery = db.prepare<Hadith, [number, number]>(
  "SELECT * FROM hadiths WHERE book_id = ? AND number = ?"
);

export function getHadithsByBook(
  bookId: number,
  limit: number,
  offset: number
): Hadith[] {
  return getHadithsByBookQuery.all(bookId, limit, offset);
}

export function getHadith(bookId: number, number: number): Hadith | null {
  return getHadithQuery.get(bookId, number);
}

const searchHadithQuery = db.prepare<Hadith & { book_name: string; book_slug: string }, [string, string, number, number]>(`
  SELECT h.*, b.name as book_name, b.slug as book_slug
  FROM hadiths h
  JOIN books b ON h.book_id = b.id
  WHERE h.id_text LIKE ? OR h.arab LIKE ?
  LIMIT ? OFFSET ?
`);

export function searchHadith(
  query: string,
  limit: number,
  offset: number
) {
  const likeQuery = `%${query}%`;
  return searchHadithQuery.all(likeQuery, likeQuery, limit, offset);
}
