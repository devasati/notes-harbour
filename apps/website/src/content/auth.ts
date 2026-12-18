/**
 * Texts for the account pages: Sign in and Create account (Forgot password later).
 * The brand panel's tagline and the trial length come from the shared config, so they change in one place.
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
  trial: `${TRIAL_DAYS}-day free trial included`,
  haveAccount: 'Already have an account?',
  signIn: 'Sign in',
} as const;
