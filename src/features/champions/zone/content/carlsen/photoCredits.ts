import type { PortraitCredit } from '@/config/championPortraits';

/**
 * THE PHOTOS ON MAGNUS CARLSEN'S PAGE (#654 D8), credited on /credits. The story's photos and each episode's header are
 * credited on the page too; the four at the head of the sections (hero, match, games, versus) only here. `champion` is the line's label.
 */
const BY = 'https://creativecommons.org/licenses/by/';
const BY_SA = 'https://creativecommons.org/licenses/by-sa/';
const CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
const FILE = 'https://commons.wikimedia.org/wiki/File:';

export const CARLSEN_PHOTO_CREDITS: PortraitCredit[] = [
  { champion: 'Wijk aan Zee, January 2004', year: null, author: 'Fotopersbureau De Boer', licence: 'CC0', licenceUrl: CC0, source: `${FILE}CarlsenWijkaanZee2004.jpg` },
  { champion: 'Against Sipke Ernst, Wijk aan Zee 2004', year: null, author: 'Fotoburo De Boer', licence: 'CC0', licenceUrl: CC0, source: `${FILE}ErnstCarlsenWijkaanZee2004.jpg` },
  { champion: 'Against Levon Aronian, Linares 2007', year: null, author: 'Óscar Javier García Baudet', licence: 'CC BY 3.0', licenceUrl: `${BY}3.0`, source: `${FILE}Magnus_%C3%98en_Carlsen_vs._Aronian_Linares_2007.jpg` },
  { champion: 'Against Nigel Short, London 2009', year: null, author: 'Carcharoth', licence: 'CC BY-SA 3.0', licenceUrl: `${BY_SA}3.0`, source: `${FILE}Carlsen-Short_London_Chess_Classic_round_7_(1).jpg` },
  { champion: 'Against Hikaru Nakamura, Wijk aan Zee 2013', year: null, author: 'Stefan64', licence: 'CC BY-SA 3.0', licenceUrl: `${BY_SA}3.0`, source: `${FILE}TataSteelChess2013CarlsenNakamura.jpg` },
  { champion: 'Wijk aan Zee 2013 (his games)', year: null, author: 'Frans Peeters', licence: 'CC BY-SA 2.0', licenceUrl: `${BY_SA}2.0`, source: `${FILE}Magnus_Carlsen_Tata_Steel_2013.jpg` },
  { champion: 'London 2018', year: null, author: 'Pablo Martínez Rodríguez', licence: 'CC BY-SA 4.0', licenceUrl: `${BY_SA}4.0`, source: `${FILE}Magnus_Carlsen,_2018.jpg` },
  { champion: 'Against Fabiano Caruana, London 2018 (against other champions)', year: null, author: 'Pablo Martínez Rodríguez', licence: 'CC BY-SA 4.0', licenceUrl: `${BY_SA}4.0`, source: `${FILE}Match_Carlsen-Caruana.jpg` },
  { champion: 'Dubai 2021, game 1 (the match)', year: null, author: 'mos.ru', licence: 'CC BY 4.0', licenceUrl: `${BY}4.0`, source: `${FILE}Magnus_Carlsen,_Sergey_Sobyanin,_Ian_Nepomniachtchi_(2021-12-03).jpg` },
  { champion: 'Against Alireza Firouzja, Zagreb 2023', year: null, author: 'Miroslav.vajdic', licence: 'CC BY-SA 4.0', licenceUrl: `${BY_SA}4.0`, source: `${FILE}Magnus_Carlsen_-_Zagreb.jpg` },
  { champion: 'Zagreb 2025 (chapter 8)', year: null, author: 'Miroslav.vajdic', licence: 'CC BY 4.0', licenceUrl: `${BY}4.0`, source: `${FILE}Magnus_Carlsen_in_2025.jpg` },
  { champion: 'Zagreb 2025 (the page head and its link preview)', year: null, author: 'Miroslav.vajdic', licence: 'CC BY 4.0', licenceUrl: `${BY}4.0`, source: `${FILE}Magnus_Carlsen_at_Rapid_$_Blitz_2025.jpg` },
];
