/**
 * Features section texts. Each tile names the illustration it shows (`art`) — see graphics/FeatureArt.
 * `size: 'wide'` and `'tall'` make a tile span more of the bento grid on large screens.
 */
import { SITE } from '@notes-harbour/shared';

export type FeatureArtName = 'notes' | 'board' | 'sheet' | 'pdf' | 'search' | 'lock' | 'ai';

export interface FeatureTileContent {
  readonly art: FeatureArtName;
  readonly title: string;
  readonly text: string;
  readonly size?: 'wide' | 'tall';
  readonly badge?: string;
}

export const features = {
  eyebrow: 'Features',
  title: 'Everything you study, in one place',
  lead: SITE.taglines.study,
  tiles: [
    {
      art: 'notes',
      size: 'wide',
      title: 'Rich notes',
      text: 'Write in Markdown with live preview: headings, tables, code, maths, diagrams and callouts.',
    },
    {
      art: 'board',
      size: 'tall',
      title: 'Infinite whiteboard',
      text: 'Sketch ideas, draw diagrams and connect shapes on a canvas that never runs out.',
    },
    {
      art: 'sheet',
      title: 'A4 note sheets',
      text: 'Handwrite and draw on real pages: lined, grid, dotted or Cornell.',
    },
    {
      art: 'pdf',
      title: 'Read and annotate PDFs',
      text: 'Highlight, draw and search inside your course PDFs without changing the original.',
    },
    {
      art: 'search',
      title: 'Find anything',
      text: 'Search every page instantly and pick up exactly where you left off.',
    },
    {
      art: 'lock',
      title: 'Private and offline',
      text: 'Your notes stay on your computer and work without the internet.',
    },
    {
      art: 'ai',
      title: 'AI for Pro',
      text: 'Ask anything from your notes, generate AI notes and get a handwriting helper.',
      badge: 'Coming soon',
    },
  ] satisfies FeatureTileContent[],
} as const;
