/**
 * Reading test emails from Mailpit (the local inbox that catches everything the API sends).
 * Yours runs at http://127.0.0.1:8025; Jenkins runs its own copy and sets E2E_MAILPIT_URL.
 */
import { expect } from '@playwright/test';

const MAILPIT = process.env['E2E_MAILPIT_URL'] ?? 'http://127.0.0.1:8025';

interface Summary {
  readonly ID: string;
  readonly Subject: string;
}

/** A unique address per test run, so old emails in the inbox never get in the way. */
export function uniqueEmail(label: string): string {
  return `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
}

/** Waits until an email with this subject reaches this address; returns its plain-text body. */
export async function waitForEmail(to: string, subject: string): Promise<string> {
  let id: string | undefined;
  await expect
    .poll(
      async () => {
        const url = `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`;
        const result = (await (await fetch(url)).json()) as { messages?: Summary[] };
        id = result.messages?.find((message) => message.Subject === subject)?.ID;
        return id;
      },
      { message: `email "${subject}" to ${to}`, timeout: 20_000, intervals: [250, 500, 1000] },
    )
    .toBeTruthy();
  const message = (await (await fetch(`${MAILPIT}/api/v1/message/${id}`)).json()) as { Text: string };
  return message.Text;
}

/** The link with a token in an email (e.g. http://127.0.0.1:5181/verify-email#token=…). */
export function tokenLink(text: string): string {
  const link = /(https?:\/\/\S+#token=[A-Za-z0-9_-]+)/.exec(text)?.[1];
  if (!link) throw new Error(`no link with a token in:\n${text}`);
  return link;
}
