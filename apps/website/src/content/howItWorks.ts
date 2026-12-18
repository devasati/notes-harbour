/** "How it works" section texts. The title is the action tagline from site.config. */
import { SITE } from '@notes-harbour/shared';

export const howItWorks = {
  eyebrow: 'How it works',
  title: SITE.taglines.action,
  steps: [
    { title: 'Create a subject', text: 'One for each course or topic.' },
    { title: 'Write, sketch and annotate', text: 'Pages, boards and PDFs side by side.' },
    { title: 'Review and revise', text: 'With bookmarks, progress ticks and search.' },
  ],
  focusTitle: 'Built for focus',
  focus: ['Light and dark themes', 'Pen and touch support', 'Keyboard shortcuts', 'Automatic saving'],
} as const;
