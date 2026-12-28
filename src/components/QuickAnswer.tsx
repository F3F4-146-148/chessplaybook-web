import type { ReactNode } from 'react';

/**
 * The question people come with, answered first and in plain sentences, in the page's own HTML. Most of the visits an AI
 * answer sends, and most of the pages it quotes, are for a fact: who won, when, where (Bing's AI report, 28 Dec 2026).
 */
export function QuickAnswer({ question, children, className = 'mb-12' }: { question: string; children: ReactNode; className?: string }) {
  return (
    <section className={`${className} rounded-lg border border-border bg-card p-5 sm:p-7`}>
      <h2 className="mb-3 font-playfair text-2xl font-bold text-foreground">{question}</h2>
      <div className="space-y-3 text-base leading-7 text-foreground">{children}</div>
    </section>
  );
}
