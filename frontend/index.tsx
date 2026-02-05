import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

const API_BASE = "http://localhost:3002";

interface Book {
  id: number;
  name: string;
  slug: string;
  total: number;
}

interface Hadith {
  number: number;
  arab: string;
  id: string; // Indonesian translation
  id_text?: string;
  book_name?: string; // From search results
  book_slug?: string; // From search results
}

function App() {
  const [view, setView] = useState<"books" | "hadiths" | "search">("books");
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Hadith[]>([]);
  const [readHadiths, setReadHadiths] = useState<Set<string>>(new Set());
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  useEffect(() => {
    fetchBooks();
    const storedRead = localStorage.getItem("readHadiths");
    if (storedRead) {
      setReadHadiths(new Set(JSON.parse(storedRead)));
    }
  }, []);

  const markAsRead = (hadithKey: string) => {
    const newRead = new Set(readHadiths);
    newRead.add(hadithKey);
    setReadHadiths(newRead);
    localStorage.setItem("readHadiths", JSON.stringify([...newRead]));
  };

  const isRead = (bookSlug: string, number: number) => {
    return readHadiths.has(`${bookSlug}:${number}`);
  };

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/books`);
      const data = (await res.json()) as Book[];
      setBooks(data);
    } catch (err) {
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHadiths = async (slug: string, pageNum = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/books/${slug}?page=${pageNum}&limit=10`);
      const data = (await res.json()) as { hadiths: Hadith[] };
      setHadiths(data.hadiths);
      setSelectedBook(slug);
      setView("hadiths");
      setPage(pageNum);

      // Auto-mark as read when loaded (simple heuristic for now)
      data.hadiths.forEach(h => markAsRead(`${slug}:${h.number}`));

    } catch (err) {
      console.error("Error fetching hadiths:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setView("search");
    try {
      const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  };

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <span key={i} style={{ backgroundColor: "yellow" }}>{part}</span>
        : part
    );
  };

  const filteredHadiths = showUnreadOnly
    ? hadiths.filter(h => !isRead(selectedBook!, h.number))
    : hadiths;

  return (
    <div>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        <h1 style={{ margin: 0, cursor: 'pointer' }} onClick={() => setView("books")}>📚 Hadith Browser</h1>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '5px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hadiths..."
            style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          <button type="submit" style={{ background: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>Search</button>
        </form>
      </header>

      {view !== "books" && (
        <button className="back-btn" onClick={() => setView("books")}>
          ← Back to Books
        </button>
      )}

      {loading && <p>Loading...</p>}

      {view === "books" && !loading && (
        <div className="book-list">
          {books.map((book) => (
            <div
              key={book.id}
              className="book-item"
              onClick={() => fetchHadiths(book.slug)}
            >
              <h3>{book.name}</h3>
              <p>{book.total} Hadiths</p>
            </div>
          ))}
        </div>
      )}

      {view === "hadiths" && !loading && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Book: {selectedBook}</h2>
            <label>
              <input
                type="checkbox"
                checked={showUnreadOnly}
                onChange={(e) => setShowUnreadOnly(e.target.checked)}
              /> Show Unread Only
            </label>
          </div>

          {filteredHadiths.map((h) => {
             const read = isRead(selectedBook!, h.number);
             return (
              <div key={h.number} className="card" style={{ opacity: read ? 0.7 : 1, borderLeft: read ? '5px solid #ccc' : '5px solid #007bff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                   <p><strong>#{h.number}</strong></p>
                   {read && <span style={{ fontSize: '0.8em', color: '#666' }}>✓ Read</span>}
                </div>
                <p className="hadith-text" dir="rtl">{h.arab}</p>
                <p>{h.id_text || h.id}</p>
              </div>
            );
          })}

          <div className="pagination">
            <button
              disabled={page === 1}
              onClick={() => fetchHadiths(selectedBook!, page - 1)}
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button onClick={() => fetchHadiths(selectedBook!, page + 1)}>
              Next
            </button>
          </div>
        </div>
      )}

      {view === "search" && !loading && (
        <div>
          <h2>Search Results for "{searchQuery}"</h2>
          {searchResults.length === 0 ? <p>No results found.</p> : (
            searchResults.map((h, idx) => (
              <div key={idx} className="card">
                <p><strong>{h.book_name} #{h.number}</strong></p>
                <p className="hadith-text" dir="rtl">{highlightText(h.arab, searchQuery)}</p>
                <p>{h.id_text ? highlightText(h.id_text, searchQuery) : h.id}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(<App />);