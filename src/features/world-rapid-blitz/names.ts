/** Names and points as the event's pages print them. No imports, so scripts/events reads this file too. */

/** Known by another order than their broadcast name gives (his page and our reports say Pranav V). */
const KNOWN_AS: Record<string, string> = {
  'Pranav, V': 'Pranav V', 'Erigaisi Arjun': 'Arjun Erigaisi', 'Aravindh, Chithambaram VR.': 'Aravindh Chithambaram',
  'Vaishali, Rameshbabu': 'Vaishali Rameshbabu',
};

/** Chinese players are named surname first, as in our reports ("Lei Tingjie"). */
const SURNAME_FIRST = new Set([
  'Bai, Jinshi', 'Bu, Xiangzhi', 'Hou, Yifan', 'Ju, Wenjun', 'Kong, Xiangrui', 'Lei, Tingjie', 'Lu, Miaoyi', 'Lu, Shanglei', 'Ma, Qun',
  'Song, Yuxin', 'Tan, Zhongyi', 'Wei, Yi', 'Xue, Tianhao', 'Yu, Yangyi', 'Zhao, Xue', 'Zhou, Shumeng', 'Zhu, Jiner',
]);

/** "Carlsen, Magnus" as "Magnus Carlsen"; a name without a comma stays as it is. */
export function displayName(pgnName: string): string {
  if (SURNAME_FIRST.has(pgnName)) return pgnName.replace(',', '');
  const i = pgnName.indexOf(',');
  return KNOWN_AS[pgnName] ?? (i < 0 ? pgnName : `${pgnName.slice(i + 1).trim()} ${pgnName.slice(0, i).trim()}`);
}

/** 10.5 as "10½", 0.5 as "½", 3 as "3". */
export function scoreLabel(score: number): string {
  const whole = Math.floor(score);
  const half = score - whole >= 0.5;
  if (!half) return String(whole);
  return whole === 0 ? "½" : `${whole}½`;
}

/** Lichess's "Semifinals | Game 1" as "Semifinals, game 1". */
export const roundLabel = (name: string) => name.replace(/\s*\|\s*(.)/g, (_, c: string) => `, ${c.toLowerCase()}`);
