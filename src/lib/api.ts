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

// Response envelopes of the NestJS API.
export interface ApiSuccess<T> {
  data: T;
}

export interface ApiErrorDetail {
  field: string;
  code: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}
