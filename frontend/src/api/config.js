const PRODUCTION_API_FALLBACK =
  "https://budget-wow-smart-ai.onrender.com/api";

/** Shared API base — set VITE_API_URL in Vercel (production) or use /api with Vite proxy (local dev). */
export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? PRODUCTION_API_FALLBACK : "/api");
