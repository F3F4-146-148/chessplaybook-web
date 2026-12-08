/**
 * /courses-and-books (#721 step one, owner 2026-12-07): the "Coming soon" page behind the Train menu's
 * Courses & Books item. The item's clicks measure interest before any analysis of the section; this page only
 * makes sure the click never lands on a dead link.
 *
 * noindex, in the prerendered HTML (generate-route-html.cjs): there is nothing here to search for yet.
 */
import { Link } from 'react-router-dom';
import SeoHead from '@/components/SeoHead';

export default function CoursesAndBooks() {
  return (
    <>
      <SeoHead routeKey="courses-and-books" />
      <div className="bg-background flex flex-col">
        <div className="py-12 px-4 sm:px-6 lg:px-8 flex-grow">
          <div className="max-w-xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-8">Courses &amp; Books</h1>
            <div className="surface-card rounded-lg p-6 space-y-4 text-foreground" data-testid="courses-books-page">
              <p className="text-lg font-semibold">Coming soon</p>
              <p>This section is not open yet.</p>
              <p className="text-muted-foreground">
                Until then, train with <Link to="/puzzles" className="text-link hover:underline">puzzles</Link> or
                play a <Link to="/play" className="text-link hover:underline">guided game against the Master</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
