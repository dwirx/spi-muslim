import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import * as HadithController from "./controllers/hadith.ts";

const app = new Elysia()
  .use(cors())
  .get("/", () => "Welcome to Hadith API")
  .get("/books", HadithController.getBooks)
  .get("/books/:slug", HadithController.getBook)
  .get("/books/:slug/:number", HadithController.getHadith)
  .get("/search", HadithController.searchHadith)
  .listen(3002);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
