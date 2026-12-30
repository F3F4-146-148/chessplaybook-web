import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import QUESTIONS from '@/config/page-questions.json';
import routeMeta from '@/config/route-meta.json';
import { PageQuestions, type QuestionsKey } from './PageQuestions';

const KEYS = Object.keys(QUESTIONS) as QuestionsKey[];

describe('PageQuestions', () => {
  it.each(KEYS)('%s: its first line, every question a heading with its answer', (key) => {
    render(<MemoryRouter><PageQuestions routeKey={key} /></MemoryRouter>);
    expect(screen.getByText(routeMeta[key].body)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(QUESTIONS[key].items.map((i) => i.q));
  });

  it('leads to the game review from every page but the two that review in place', () => {
    const leads = KEYS.filter((k) => JSON.stringify(QUESTIONS[k]).includes('"/game-review"'));
    expect(leads).toEqual(['analysis', 'openings', 'champion-challenge']);
  });

  it('has no em dash', () => expect(JSON.stringify(QUESTIONS)).not.toContain('\u2014'));
});
