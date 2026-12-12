import type { StoryBlock } from '../../story/types';

/*
  "Who he is", the essay on Sindarov's page (W4, Sindarov plan B4). Every fact in it is told in one of the chapters, with
  its sources. Judgements are ours and are said as ours. A living person (D4): present tense for the person; websites
  never named. His goal is quoted from his FIDE interview (20 April 2026); no rating target is put in his mouth (the 2900
  aim was reported only as his team's, by one outlet).
*/
export const SINDAROV_ESSAY: { reviewed: string; blocks: StoryBlock[] } = {
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'p', text: "Javokhir Sindarov is the world chess champion. He won the title in Geneva on 10 December 2026, two days after his 21st birthday, beating Gukesh 7½-5½. He is the 19th champion, the first from Uzbekistan, and the second youngest ever, after the man he beat." },
    { kind: 'h', text: 'From Tashkent' },
    { kind: 'p', text: "His grandfather taught him the game in Tashkent when he was about four. He was a grandmaster at twelve, one of the youngest in history, and at sixteen he won Olympiad gold with a young Uzbek team that surprised the chess world. By his own account it was the pandemic that made him serious about the game." },
    { kind: 'h', text: 'Two years' },
    { kind: 'p', text: "Then everything came at once. In January 2025 he started working with the coach Roman Vidonyak. In November he won the World Cup in Goa, the youngest winner ever. In April 2026 he won the Candidates in Cyprus with 10 points from 14 and no loss, a record for the tournament in its present format. In December he was champion." },
    { kind: 'h', text: 'How he plays' },
    { kind: 'p', text: "To us, he plays like a player who has prepared for every kind of game. On the way to the title he won with an exchange sacrifice in the Sicilian and a queen sacrifice on his birthday, and he made sure of it with a long defence in the last game. He calls himself a very solid player. In the Candidates and the match he lost one game in twenty-seven." },
    { kind: 'h', text: 'What comes next' },
    { kind: 'p', text: "He has said where he wants to go. In April 2026, before the match, his answer was that the world title was the next step, and that in a few years he wants to be the best player in the world. This page will follow him there, with his latest results at the top and his games added after every event." },
  ],
};
