/**
 * Where the backend API lives, set at build time from `API_URL` (vite.config.ts).
 * Until launch it's the local API, http://localhost:8000 (ADR-0013).
 */
declare const __API_URL__: string;

export const API_URL = (typeof __API_URL__ === 'string' && __API_URL__) || 'http://localhost:8000';
