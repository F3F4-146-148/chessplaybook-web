/**
 * A guide in the panel (one-panel plan D2): the head becomes Back, the title and a close button; the cards are the
 * guide's; the action row goes back to where the player was. The line or the walk under it waits as it was (D1).
 * Back from a guide goes to the list of guides; from the list it closes.
 */
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { WorkspaceList } from '@/components/workspace/Workspace';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { GUIDES, guideOf } from '../guides';

export function GuideHead({ m }: { m: OpeningTrainerModel }) {
  const { guide, openGuide, closeGuide } = m;
  const g = guide && guide !== 'list' ? guideOf(guide) : null;
  return (
    <div className="openings-panel-head openings-guide-head" data-trainer-guide-head>
      <button type="button" onClick={g ? () => openGuide('list') : closeGuide} className="openings-back">
        <ChevronLeft aria-hidden />
        Back
      </button>
      <span className="openings-guide-title">{g ? g.title : 'Guides'}</span>
      <button type="button" onClick={closeGuide} className="openings-guides-btn" aria-label="Close the guide" title="Close">
        <X aria-hidden />
      </button>
    </div>
  );
}

export function GuideBody({ m }: { m: OpeningTrainerModel }) {
  const { guide, openGuide } = m;
  const g = guide && guide !== 'list' ? guideOf(guide) : null;
  if (g) return <div className="openings-guide" data-trainer-guide={g.id} data-workspace-list><g.Component m={m} /></div>;
  return (
    <div className="openings-guide" data-trainer-guide="list" data-workspace-list>
      <WorkspaceList label="Guides">
        {GUIDES.map((x) => (
          <button key={x.id} type="button" onClick={() => openGuide(x.id, 'head')} className="openings-first-option" data-guide-item={x.id}>
            <span className="openings-picker-name">
              <span>{x.title}</span>
              <ChevronRight aria-hidden className="openings-first-chevron" />
            </span>
            <small>{x.line}</small>
          </button>
        ))}
      </WorkspaceList>
    </div>
  );
}

/** Back to where the player was: the openings (a first visit), Learn, Train, or the line under way. */
export function GuideActions({ m }: { m: OpeningTrainerModel }) {
  const { closeGuide, welcome, training, sess } = m;
  const label = welcome ? 'Back to the openings' : !training ? 'Back to Learn' : sess.session ? 'Back to your line' : 'Back to Train';
  return (
    <div className="openings-actions" data-trainer-actions>
      <button type="button" onClick={closeGuide} className="card-btn card-btn-primary w-full" data-guide-close>{label}</button>
    </div>
  );
}
