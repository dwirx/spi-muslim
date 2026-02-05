import * as BookModel from "../models/book.ts";
import * as HadithModel from "../models/hadith.ts";

export const getBooks = () => {
  return BookModel.getAllBooks();
};

export const getBook = ({
  params,
  query,
  set,
}: {
  params: { slug: string };
  query: { limit?: string; page?: string };
  set: any;
}) => {
  const { slug } = params;
  const limit = parseInt(query.limit || "20", 10);
  const page = parseInt(query.page || "1", 10);

  const book = BookModel.getBookBySlug(slug);

  if (!book) {
    set.status = 404;
    return { error: "Book not found" };
  }

  const offset = (page - 1) * limit;
  const hadiths = HadithModel.getHadithsByBook(book.id, limit, offset);

  return { ...book, hadiths };
};

export const getHadith = ({
  params,
  set,
}: {
  params: { slug: string; number: string };
  set: any;
}) => {
  const { slug, number } = params;
  const hadithNumber = parseInt(number, 10);

  const book = BookModel.getBookBySlug(slug);

  if (!book) {
    set.status = 404;
    return { error: "Book not found" };
  }

  const hadith = HadithModel.getHadith(book.id, hadithNumber);

  if (!hadith) {
    set.status = 404;
    return { error: "Hadith not found" };
  }

  return hadith;
};

export const searchHadith = ({
  query,
  set,
}: {
  query: { q?: string; limit?: string; page?: string };
  set: any;
}) => {
  const searchQuery = query.q;
  const limit = parseInt(query.limit || "20", 10);
  const page = parseInt(query.page || "1", 10);
  const offset = (page - 1) * limit;

  if (!searchQuery) {
    set.status = 400;
    return { error: "Query parameter 'q' is required" };
  }

  const results = HadithModel.searchHadith(searchQuery, limit, offset);
  return { results };
};
