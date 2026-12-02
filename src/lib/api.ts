import "server-only";
import axios, { isAxiosError } from "axios";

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

// Every failed api call rejects with this (see the interceptor below),
// so callers never need to know about axios.
export class ApiError extends Error {
  // null when no response came back (api down, unreachable, timed out).
  readonly status: number | null;
  // The api's error.code, or one of our own:
  // NETWORK_ERROR (no response) / INVALID_RESPONSE (no { error } envelope).
  readonly code: string;
  readonly details: ApiErrorDetail[];

  constructor(init: {
    status: number | null;
    code: string;
    message: string;
    details?: ApiErrorDetail[];
    cause?: unknown;
  }) {
    super(init.message, { cause: init.cause });
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.details = init.details ?? [];
  }
}

function toApiError(e: unknown): unknown {
  if (!isAxiosError<ApiErrorBody>(e)) return e;

  if (!e.response) {
    return new ApiError({
      status: null,
      code: "NETWORK_ERROR",
      message: e.message,
      cause: e,
    });
  }

  const { status, data } = e.response;
  const error = data?.error;

  if (!error) {
    return new ApiError({
      status,
      code: "INVALID_RESPONSE",
      message: `api responded ${status} without an error envelope`,
      cause: e,
    });
  }

  return new ApiError({
    status,
    code: error.code,
    message: error.message,
    details: error.details,
    cause: e,
  });
}

api.interceptors.response.use(undefined, (e: unknown) =>
  Promise.reject(toApiError(e)),
);
