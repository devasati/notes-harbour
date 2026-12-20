/**
 * useApiForm — the shared behaviour of every account form, so each form only says what to check and send.
 *
 *   const form = useApiForm();
 *   <form onSubmit={form.handleSubmit(async (data) => { ...checks...; await authApi.login(...) })}>
 *
 * - The action gets the form's values (FormData). It may return field errors found in the browser
 *   (e.g. { email: 'Enter your email address.' }); then nothing is sent.
 * - While it runs, `busy` is true (buttons show "Signing in…" and can't be pressed twice).
 * - API errors are shown where they belong: per-field messages under the fields, others in an Alert (`formError`).
 * - After an error, focus moves to the first wrong field, so keyboard and screen-reader users land on it.
 */
import { type FormEvent, useState } from 'react';

import { requestErrors } from '../../content/auth';
import { ApiError } from '../../lib/api/client';

export type FieldErrors = Readonly<Record<string, string>>;
type Action = (data: FormData) => Promise<FieldErrors | undefined> | FieldErrors | undefined;

export function useApiForm() {
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  function showFieldErrors(formElement: HTMLFormElement, errors: FieldErrors) {
    setFieldErrors(errors);
    // After React has drawn the messages, move focus to the first invalid field.
    requestAnimationFrame(() => formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  function handleSubmit(action: Action) {
    return async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (busy) return;
      const formElement = event.currentTarget;
      setFieldErrors({});
      setFormError(null);
      setBusy(true);
      try {
        const found = await action(new FormData(formElement));
        if (found && Object.keys(found).length > 0) showFieldErrors(formElement, found);
      } catch (error) {
        if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
          showFieldErrors(formElement, error.fields);
        } else {
          setFormError(error instanceof ApiError ? error.message : requestErrors.unexpected);
        }
      } finally {
        setBusy(false);
      }
    };
  }

  return { busy, fieldErrors, formError, setFormError, handleSubmit } as const;
}
