/** FAQ section texts (approved). The contact block replaces the old Contact page. */
import { FREE_SUBJECT_LIMIT, TRIAL_DAYS } from '@notes-harbour/shared';

export const faq = {
  eyebrow: 'FAQ',
  title: 'Frequently asked questions',
  contactTitle: 'Still have a question?',
  contactText: "Email us and we'll get back to you. We usually reply within 2 working days.",
  items: [
    {
      q: 'What is Notes Harbour?',
      a: 'A Windows app that keeps your notes, whiteboards, A4 note sheets and PDFs together in one private workspace.',
    },
    {
      q: 'Does it work offline?',
      a: "Yes. After you activate it once online, it works without the internet until your plan's licence period ends.",
    },
    { q: 'Where are my notes stored?', a: 'On your own computer, as ordinary files. We never upload your notes.' },
    {
      q: 'Is there a free plan?',
      a: `Yes — the Free plan is free forever, with up to ${FREE_SUBJECT_LIMIT} subjects. Every new account can also try paid features free for ${TRIAL_DAYS} days.`,
    },
    {
      q: "What's the difference between Basic and Pro?",
      a: 'Basic adds unlimited subjects, notes backup and PDF annotation. Pro adds AI features as they arrive.',
    },
    {
      q: 'When do the AI features arrive?',
      a: 'They\'re in development and marked "Coming soon". Pro subscribers get them as soon as they\'re released.',
    },
    {
      q: 'Which devices are supported?',
      a: 'Windows at launch, with pen and touch support. A macOS version is coming soon.',
    },
    { q: 'Can I cancel any time?', a: 'Yes. Your notes stay on your computer whatever you decide.' },
    { q: 'How do I get help?', a: 'Email our support team — the address is just below these questions.' },
  ],
} as const;
