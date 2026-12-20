/**
 * Types for the backend API, generated from the contract (docs/api/openapi.json) - never written by hand.
 * After changing the API, run `pnpm api:openapi`: it rewrites the contract and `schema.d.ts`.
 *
 * Usage:  import type { ApiSchemas } from '@notes-harbour/shared/api';
 *         type User = ApiSchemas['UserOut'];
 */
import type { components } from './schema';

export type ApiSchemas = components['schemas'];
export type { components, paths } from './schema';
