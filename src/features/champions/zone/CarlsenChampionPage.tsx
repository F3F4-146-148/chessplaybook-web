import ChampionZonePage from './ChampionZonePage';
import { CARLSEN_PAGE } from './content/carlsen/page';

/* MAGNUS CARLSEN'S PAGE, /champions/carlsen (#654): the shared champion page with his content (Carlsen plan B). */
export default function CarlsenChampionPage() {
  return <ChampionZonePage content={CARLSEN_PAGE} />;
}
