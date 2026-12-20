/** The quick in-browser checks used by the account forms (validate.ts). */
import { describe, expect, it } from 'vitest';

import { formErrors } from '../../content/auth';
import { emailProblem, newPasswordProblem, onlyProblems, passwordValue, textValue } from './validate';

describe('form checks', () => {
  it('trims text values but keeps passwords exactly as typed', () => {
    const data = new FormData();
    data.set('email', '  a@example.com ');
    data.set('password', ' spaced password ');
    expect(textValue(data, 'email')).toBe('a@example.com');
    expect(passwordValue(data, 'password')).toBe(' spaced password ');
    expect(textValue(data, 'missing')).toBe('');
  });

  it('checks the email shape', () => {
    expect(emailProblem('')).toBe(formErrors.emailRequired);
    expect(emailProblem('not-an-email')).toBe(formErrors.emailInvalid);
    expect(emailProblem('a@example')).toBe(formErrors.emailInvalid);
    expect(emailProblem('a@example.com')).toBeUndefined();
  });

  it('checks new passwords (8 characters or more)', () => {
    expect(newPasswordProblem('')).toBe(formErrors.passwordRequired);
    expect(newPasswordProblem('1234567')).toBe(formErrors.passwordTooShort);
    expect(newPasswordProblem('12345678')).toBeUndefined();
  });

  it('keeps only the fields that have a problem', () => {
    expect(onlyProblems({ email: undefined, password: undefined })).toBeUndefined();
    expect(onlyProblems({ email: 'Bad.', password: undefined })).toEqual({ email: 'Bad.' });
  });
});
