/**
 * The guides (one-panel plan D2-D4): read in the panel over Learn or a line, which wait as they were (D1). Each has an
 * id (`?guide=<id>`), a title, a line for the list and its body. Opening principles is today's welcome goals (D3);
 * How the trainer works is the trainer written out (D4, copy for the owner's approval).
 */
import type { ComponentType } from 'react';
import type { GuideId, OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { LearnMasterCard } from '../panel/LearnMasterCard';
import { HowGuide } from './HowGuide';

export interface Guide {
  id: GuideId;
  title: string;
  line: string;
  Component: ComponentType<{ m: OpeningTrainerModel }>;
}

export const GUIDES: ReadonlyArray<Guide> = [
  { id: 'principles', title: 'Opening principles', line: 'The goals of the first moves, shown on the board.', Component: LearnMasterCard },
  { id: 'how', title: 'How the trainer works', line: 'Learning, training, the score, reviews and hints.', Component: HowGuide },
];

export const guideOf = (id: string) => GUIDES.find((g) => g.id === id) ?? null;
