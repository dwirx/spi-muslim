# Hadith API

A high-performance, modern REST API for serving Hadith collections, built with [Bun](https://bun.sh) and [ElysiaJS](https://elysiajs.com).

## 🚀 Tech Stack

- **Runtime:** [Bun](https://bun.sh)
- **Framework:** [ElysiaJS](https://elysiajs.com)
- **Database:** SQLite (via `bun:sqlite`)
- **Language:** TypeScript

## ✨ Features

- **Fast & Efficient:** Optimized for low latency using Bun and Elysia.
- **Book Listing:** Browse available Hadith collections.
- **Pagination:** Efficiently paginate through thousands of Hadiths.
- **Direct Access:** Retrieve specific Hadiths by book and number.

## 🛠️ Installation & Setup

1. **Install Bun** (if not already installed):
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```

2. **Install Dependencies:**
   ```bash
   bun install
   ```

3. **Database Setup:**
   Ensure `hadith.sqlite` is present in the root directory.

## 🏃‍♂️ Running the API

**Development Mode:**
```bash
bun run dev
```

**Production Mode:**
```bash
bun run start
```

## 🔌 API Endpoints

### 1. List All Books
Returns a list of all available Hadith books.
- **URL:** `/books`
- **Method:** `GET`

### 2. Get Book Details (with Pagination)
Get details of a specific book and a paginated list of its Hadiths.
- **URL:** `/books/:slug`
- **Method:** `GET`
- **Query Parameters:**
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 20)

### 3. Get Specific Hadith
Retrieve a single Hadith by its number within a book.
- **URL:** `/books/:slug/:number`
- **Method:** `GET`

## 🧪 Testing

Run the test suite:
```bash
bun test
```

## 📂 Project Structure

- `src/index.ts`: Application entry point & route definitions.
- `src/controllers/`: Request handlers and logic.
- `src/models/`: Database models and queries.
- `src/db/`: Database connection setup.
