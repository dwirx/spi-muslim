import { db } from "../db/index.ts";

export interface Book {
  id: number;
  name: string;
  slug: string;
  total: number;
}

const getAllBooksQuery = db.prepare<Book, []>("SELECT * FROM books");
const getBookBySlugQuery = db.prepare<Book, [string]>("SELECT * FROM books WHERE slug = ?");

export function getAllBooks(): Book[] {
  return getAllBooksQuery.all();
}

export function getBookBySlug(slug: string): Book | null {
  return getBookBySlugQuery.get(slug);
}
