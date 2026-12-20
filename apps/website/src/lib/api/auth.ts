/**
 * Account calls, one function per API endpoint (contract: docs/api/auth-api.md).
 * The request and response types are generated from the API itself (@notes-harbour/shared/api), so a change
 * on the server that the website doesn't follow becomes a type error here.
 */
import type { ApiSchemas } from '@notes-harbour/shared/api';

import { apiRequest } from './client';

export type User = ApiSchemas['UserOut'];
export type RegisterInput = ApiSchemas['RegisterRequest'];
export type LoginInput = ApiSchemas['LoginRequest'];

export const authApi = {
  /** Create an account. Same answer whether or not the email exists; a link is emailed either way. */
  register: (input: RegisterInput) => apiRequest('/api/v1/auth/register', { method: 'POST', body: input }),

  /** Sign in. The API sets the httpOnly cookies; this returns the user. */
  login: (input: LoginInput) =>
    apiRequest<User>('/api/v1/auth/login', { method: 'POST', body: input, renewSession: false }),

  /** Sign out (ends this sign-in and clears the cookies). */
  logout: () => apiRequest('/api/v1/auth/logout', { method: 'POST', renewSession: false }),

  /** The signed-in user; rejects with code "not_authenticated" when signed out. */
  me: () => apiRequest<User>('/api/v1/users/me'),

  verifyEmail: (token: string) =>
    apiRequest('/api/v1/auth/verify-email', { method: 'POST', body: { token }, renewSession: false }),

  resendVerification: (email: string) =>
    apiRequest('/api/v1/auth/resend-verification', { method: 'POST', body: { email }, renewSession: false }),

  forgotPassword: (email: string) =>
    apiRequest('/api/v1/auth/forgot-password', { method: 'POST', body: { email }, renewSession: false }),

  resetPassword: (token: string, password: string) =>
    apiRequest('/api/v1/auth/reset-password', { method: 'POST', body: { token, password }, renewSession: false }),
};
