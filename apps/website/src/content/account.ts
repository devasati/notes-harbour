/**
 * Texts for the Account page (/account). Kept small on purpose for now: plan, licence and downloads are
 * added to this page in later steps, when they really work.
 */
export const account = {
  seo: { title: 'Your account — Notes Harbour', description: 'Your Notes Harbour account.' },
  loading: 'Loading your account…',
  retry: 'Try again',
  greeting: (firstName: string) => `Hello, ${firstName}`,
  lead: 'Your Notes Harbour account.',
  name: 'Name',
  email: 'Email',
  verified: 'Confirmed',
  notVerified: 'Not confirmed yet',
  verifyNote: 'Please confirm your email: we sent you a link when you signed up.',
  resend: 'Send the link again',
  resending: 'Sending…',
  resent: 'Sent. Check your inbox (and spam folder).',
  memberSince: 'Member since',
  signOut: 'Sign out',
  signingOut: 'Signing out…',
} as const;
