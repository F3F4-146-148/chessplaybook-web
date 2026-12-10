import ChampionZonePage from './ChampionZonePage';
import { FISCHER_PAGE } from './content/fischer/page';

/* BOBBY FISCHER'S PAGE, /champions/fischer (#654): the shared champion page with his content (Carlsen plan B0). */
export default function FischerChampionPage() {
  return <ChampionZonePage content={FISCHER_PAGE} />;
}
