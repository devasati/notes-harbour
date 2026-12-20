/**
 * Texts for the account pages: Sign in, Create account, Verify email, Forgot password and Reset password.
 * The brand panel's tagline and the trial length come from the shared config, so they change in one place.
 * Error messages that come from the API (e.g. "The email or password is incorrect.") are written in the API
 * (services/api/app/core/messages.py); only messages the website decides on its own are here.
 */
import { SITE, TRIAL_DAYS } from '@notes-harbour/shared';

export const authPanel = {
  tagline: SITE.taglines.short,
  text: 'Your account keeps your subscription, licence and downloads in one place.',
  highlights: ['Works offline after activation', 'Your notes stay on your PC', 'Notes, boards and PDFs together'],
} as const;

export const signIn = {
  seo: { title: 'Sign in — Notes Harbour', description: 'Sign in to your Notes Harbour account.' },
  title: 'Welcome back',
  lead: 'Sign in to manage your plan, licence and downloads.',
  email: 'Email address',
  emailPlaceholder: 'you@example.com',
  // The "allowlist secret" marks below tell the secret scanner (detect-secrets) that these are
  // on-screen labels that merely contain the word "password", not real passwords.
  password: 'Password', // pragma: allowlist secret
  passwordPlaceholder: 'Enter your password', // pragma: allowlist secret
  showPassword: 'Show password', // pragma: allowlist secret
  hidePassword: 'Hide password', // pragma: allowlist secret
  remember: 'Remember me',
  forgot: 'Forgot password?',
  submit: 'Sign in',
  submitting: 'Signing in…',
  noAccount: 'New to Notes Harbour?',
  createAccount: 'Create an account',
} as const;

export const createAccount = {
  seo: { title: 'Create account — Notes Harbour', description: 'Create your Notes Harbour account.' },
  lamp: {
    turnOn: 'Turn the lamp on',
    turnOff: 'Turn the lamp off',
    hint: 'Pull the cord to switch on the light',
  },
  title: 'Create your account',
  lead: 'Start your study harbour in under a minute.',
  name: 'Full name',
  namePlaceholder: 'Your name',
  email: 'Email address',
  emailPlaceholder: 'you@example.com',
  // On-screen labels, not real passwords (see the note in `signIn` above).
  password: 'Password', // pragma: allowlist secret
  passwordPlaceholder: 'Create a password', // pragma: allowlist secret
  passwordHint: 'At least 8 characters', // pragma: allowlist secret
  showPassword: 'Show password', // pragma: allowlist secret
  hidePassword: 'Hide password', // pragma: allowlist secret
  agreeStart: 'I agree to the',
  terms: 'Terms',
  and: 'and',
  privacy: 'Privacy Policy',
  submit: 'Create account',
  submitting: 'Creating your account…',
  trial: `${TRIAL_DAYS}-day free trial included`,
  haveAccount: 'Already have an account?',
  signIn: 'Sign in',
} as const;

/** Problems found in the browser before anything is sent. */
export const formErrors = {
  emailRequired: 'Enter your email address.',
  emailInvalid: 'Enter a valid email address.',
  passwordRequired: 'Enter your password.', // pragma: allowlist secret
  passwordTooShort: 'Use at least 8 characters.', // pragma: allowlist secret
  nameRequired: 'Enter your name.',
  termsRequired: 'Please accept the Terms and Privacy Policy.',
} as const;

/** Connection problems (the API's own messages arrive with its answers). */
export const requestErrors = {
  network: "We couldn't reach Notes Harbour. Check your connection and try again.",
  unexpected: 'Something went wrong on our side. Please try again.',
} as const;

/** After "Create account": the same message whether or not the email already had an account (privacy). */
export const checkInbox = {
  title: 'Check your inbox',
  text: (email: string) => `We've sent an email to ${email}. Open the link in it to confirm your address.`,
  note: "Didn't get it? Check your spam folder, or send it again.",
  resend: 'Send the email again',
  resending: 'Sending…',
  resent: 'Sent again. It can take a minute to arrive.',
  continue: 'Continue to sign in',
} as const;

export const verifyEmail = {
  seo: { title: 'Confirm your email — Notes Harbour', description: 'Confirm your Notes Harbour email address.' },
  checking: 'Confirming your email…',
  doneTitle: 'Email confirmed',
  doneText: "Thanks! Your email address is confirmed. You're all set.",
  toAccount: 'Go to your account',
  toSignIn: 'Sign in',
  failedTitle: 'This link has expired',
  failedText: "Links work once, for 24 hours. Enter your email and we'll send a new one.",
  email: 'Email address',
  emailPlaceholder: 'you@example.com',
  resend: 'Send a new link',
  resending: 'Sending…',
  resent: (email: string) => `If ${email} still needs confirming, a new link is on its way.`,
  offlineTitle: "We couldn't confirm your email",
  retry: 'Try again',
} as const;

export const forgotPassword = {
  seo: { title: 'Forgot password — Notes Harbour', description: 'Reset your Notes Harbour password.' },
  title: 'Forgot your password?',
  lead: "Enter your account's email address and we'll send you a link to choose a new password.",
  email: 'Email address',
  emailPlaceholder: 'you@example.com',
  submit: 'Send reset link',
  submitting: 'Sending…',
  sentTitle: 'Check your inbox',
  sentText: (email: string) =>
    `If an account exists for ${email}, we've sent a link to reset the password. It works once, for 1 hour.`,
  back: 'Back to sign in',
} as const;

export const resetPassword = {
  seo: { title: 'Choose a new password — Notes Harbour', description: 'Choose a new Notes Harbour password.' },
  title: 'Choose a new password',
  lead: "After this you'll be signed out everywhere, then you can sign in with the new password.",
  password: 'New password', // pragma: allowlist secret
  passwordPlaceholder: 'Create a new password', // pragma: allowlist secret
  passwordHint: 'At least 8 characters', // pragma: allowlist secret
  showPassword: 'Show password', // pragma: allowlist secret
  hidePassword: 'Hide password', // pragma: allowlist secret
  submit: 'Save new password',
  submitting: 'Saving…',
  doneTitle: 'Password changed',
  doneText: "Your new password is saved and you've been signed out everywhere. Sign in with your new password.",
  toSignIn: 'Sign in',
  invalidTitle: 'This link has expired',
  invalidText: 'Reset links work once, for 1 hour. Ask for a new one and use it straight away.',
  newLink: 'Get a new link',
} as const;
