import ChampionZonePage from './ChampionZonePage';
import { SINDAROV_PAGE } from './content/sindarov/page';

/* JAVOKHIR SINDAROV'S PAGE, /champions/sindarov (W4): the shared champion page with his content (Sindarov plan B). */
export default function SindarovChampionPage() {
  return <ChampionZonePage content={SINDAROV_PAGE} />;
}
