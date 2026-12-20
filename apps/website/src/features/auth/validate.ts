/**
 * Quick checks done in the browser before sending, so people see obvious mistakes instantly.
 * The API checks everything again (the browser is never trusted); these only save a round trip.
 */
import { formErrors } from '../../content/auth';
import type { FieldErrors } from './useApiForm';

// Deliberately simple: "something@something.something". The API does the full check.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;

/** A text value from the form, trimmed (not for passwords, which keep their spaces). */
export function textValue(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

export function passwordValue(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

export function emailProblem(email: string): string | undefined {
  if (!email) return formErrors.emailRequired;
  return EMAIL_SHAPE.test(email) ? undefined : formErrors.emailInvalid;
}

export function newPasswordProblem(password: string): string | undefined {
  if (!password) return formErrors.passwordRequired;
  return password.length < PASSWORD_MIN_LENGTH ? formErrors.passwordTooShort : undefined;
}

/** Keeps only the fields that have a problem; undefined when everything is fine. */
export function onlyProblems(checks: Record<string, string | undefined>): FieldErrors | undefined {
  const problems: Record<string, string> = {};
  for (const [field, problem] of Object.entries(checks)) {
    if (problem) problems[field] = problem;
  }
  return Object.keys(problems).length > 0 ? problems : undefined;
}
