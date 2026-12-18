/**
 * FeatureArt — picks the drawing for a feature tile by name.
 * Default export because it's loaded with React `lazy` (see graphics/LazyArt): all seven drawings
 * travel together in one small file that downloads only when the Features section comes near.
 */
import type { JSX } from 'react';

import type { FeatureArtName } from '../../content/features';
import { AiArt } from './AiArt';
import { BoardArt } from './BoardArt';
import { LockArt } from './LockArt';
import { NotesArt } from './NotesArt';
import { PdfArt } from './PdfArt';
import { SearchArt } from './SearchArt';
import { SheetArt } from './SheetArt';

const ART: Record<FeatureArtName, () => JSX.Element> = {
  notes: NotesArt,
  board: BoardArt,
  sheet: SheetArt,
  pdf: PdfArt,
  search: SearchArt,
  lock: LockArt,
  ai: AiArt,
};

export default function FeatureArt({ name }: { readonly name: FeatureArtName }) {
  const Art = ART[name];
  return <Art />;
}
