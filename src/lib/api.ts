import "server-only";
import axios from "axios";

const baseURL = process.env.API_URL;

if (!baseURL) {
  throw new Error("API_URL is not set (see .env.example)");
}

// Server-side client for the bookbake api. Use from Server Actions /
// Server Components only; the browser never talks to the api directly.
export const api = axios.create({
  baseURL,
  timeout: 10_000,
  headers: { "Content-Type": "application/json" },
});
