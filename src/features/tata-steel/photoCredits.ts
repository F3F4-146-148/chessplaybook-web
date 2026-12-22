import type { PortraitCredit } from '@/config/championPortraits';

/**
 * THE PHOTOS ON THE TATA STEEL HISTORY PAGE (#991), credited on /credits and under each photo. The archive's photos are
 * Wikimedia Commons files (mostly the Dutch National Archive, Anefo); the tournament's own are its press photos, used
 * to report on the tournament with the photographer's credit, as its image-use terms ask. `champion` is the line's label.
 */
const BY_SA = 'https://creativecommons.org/licenses/by-sa/';
const CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
const FILE = 'https://commons.wikimedia.org/wiki/File:';
const PRESS = 'Tata Steel Chess Tournament press photo';

export const TATA_STEEL_PHOTO_CREDITS: PortraitCredit[] = [
  { champion: "De Moriaan, the playing hall, between the village and the dunes (chapter 1)", year: null, author: "Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/wijk-aan-zee' },
  { champion: "The village's two churches, seen from the dunes", year: null, author: "Jurriaan Hoefsmit, Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/wijk-aan-zee' },
  { champion: "The tournament's flags in front of the old church (the page head and its link preview)", year: null, author: "Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/wijk-aan-zee' },
  { champion: "A street in the village in the winter sun, the old church at its end", year: null, author: "Jurriaan Hoefsmit, Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/wijk-aan-zee' },
  { champion: "The amateurs at their boards in the hall (chapter 1, and the head of the 2027 page)", year: null, author: "Jurriaan Hoefsmit, Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/news-media/two-eleven-years-old-participants-qualifiers' },
  { champion: "A newspaper report of the tournament, January 1942", year: null, author: "Unknown", licence: 'Public domain', licenceUrl: null, source: `${FILE}Krantenartikel_Hoogtij_van_het_Kennemer_Schaakleven,_1942.jpg` },
  { champion: "The prize-giving in 1946. The winner, Albéric O'Kelly de Galway, holds the prize", year: null, author: "Fotopersbureau De Boer", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Hoogoven_Schaaktoernooi_1946_-_01.jpg` },
  { champion: "Jan Hein Donner (left) against Max Euwe, January 1958", year: null, author: "Joop van Bilsen, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Partij_tussen_Donner(links)_en_Eeuwe(rechts),_Bestanddeelnr_909-2412.jpg` },
  { champion: "Tigran Petrosian (left) at the start of the 1960 tournament in Beverwijk", year: null, author: "Joop van Bilsen, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Begin_van_de_22ste_Hoogovenschaaktoernooi_te_Beverwijk_vlnr_Petrosjan,_prof,_Bestanddeelnr_910-9239.jpg` },
  { champion: "Bent Larsen, leading the tournament, January 1961", year: null, author: "Jack de Nijs, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}De_Deen_Larsen,_koploper_in_het_Hoogovenschaaktoernooi,_Bestanddeelnr_911-9909.jpg` },
  { champion: "The two winners of 1964, Paul Keres (left) and Iivo Nei", year: null, author: "Eric Koch, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Twee_winnaars_Hoogovenschaaktoernooi,_de_twee_Russen_Kere_en_Nej,_links_P_Keres,_Bestanddeelnr_915-9903.jpg` },
  { champion: "Hans Ree (left) against Viktor Korchnoi in the first tournament in Wijk aan Zee, January 1968", year: null, author: "Eric Koch, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Hoogovenschaaktoernooi,_Hans_Ree_(links)_tegen_de_Rus_Kortchnoi,_Bestanddeelnr_920-9889.jpg` },
  { champion: "Efim Geller (left) and Mikhail Botvinnik, who shared first place in 1969", year: null, author: "Jack de Nijs, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Hoogoven_Schaaktoernooi_nr._15_Geller_(links)_en_Botwinnik,_Bestanddeelnr_922-0654.jpg` },
  { champion: "Mikhail Tal with the cup, February 1973", year: null, author: "Bert Verhoeff, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Hoogovenschaaktoernooi_Wijk_aan_Zee_,_winnaar_Tal_met_beker,_Bestanddeelnr_926-1980.jpg` },
  { champion: "Fridrik Olafsson, Max Euwe, then president of the world chess federation, and Mikhail Tal, January 1976", year: null, author: "Bert Verhoeff, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Hoogovenschaaktoernooi_(tiende_ronde)_vlnr_Olafson,_Euwe_(voorzitter_wereld,_Bestanddeelnr_928-3824.jpg` },
  { champion: "Jan Timman gives a simultaneous display at the opening of the 1979 tournament", year: null, author: "Fernando Pereira, Nationaal Archief (Anefo)", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Loting_Hoogovenschaaktoernooi_Jan_Timman_speelt_simultaan,_Bestanddeelnr_930-0803.jpg` },
  { champion: "Chess on a café terrace in the village during the tournament, January 2026", year: null, author: "Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/photo-album/photos-chess-festival-day-1-tata-steel-chess-tournament-2026' },
  { champion: "Jan Timman against Garry Kasparov, January 1999", year: null, author: "Fotopersbureau De Boer", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Jan_Timman_tegen_Garry_Kasparov_op_Hoogovens_Schaaktoernooi_1999_-_06.jpg` },
  { champion: "Magnus Carlsen at thirteen, Wijk aan Zee, January 2004", year: null, author: "Fotopersbureau De Boer", licence: 'CC0', licenceUrl: CC0, source: `${FILE}CarlsenWijkaanZee2004.jpg` },
  { champion: "Carlsen against Sipke Ernst in group C, 2004", year: null, author: "Fotopersbureau De Boer", licence: 'CC0', licenceUrl: CC0, source: `${FILE}ErnstCarlsenWijkaanZee2004.jpg` },
  { champion: "Carlsen in round seven of the 2013 tournament", year: null, author: "Frans Peeters", licence: 'CC BY-SA 2.0', licenceUrl: `${BY_SA}2.0`, source: `${FILE}Magnus_Carlsen_Tata_Steel_2013.jpg` },
  { champion: "Jan Timman at the tournament in 1970, aged eighteen", year: null, author: "Fotopersbureau De Boer", licence: 'CC0', licenceUrl: CC0, source: `${FILE}Jan_Timman_op_Hoogovenschaaktoernooi_1970_-_31.jpg` },
  { champion: "\"Online only\": the hall in January 2021", year: null, author: "Vysotsky", licence: 'CC BY-SA 4.0', licenceUrl: `${BY_SA}4.0`, source: `${FILE}TataSteelChess2021-13.jpg` },
  { champion: "Praggnanandhaa with the trophy, February 2025", year: null, author: "Lennart Ootes, Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/news-media/praggnanandhaa-wins-tata-steel-masters-2025' },
  { champion: "Nodirbek Abdusattorov with the trophy, February 2026", year: null, author: "Jurriaan Hoefsmit, Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/news-media/nodirbek-abdusattorov-wins-tata-steel-chess-tournament-2026' },
  { champion: "Jeroen van den Berg and Erwin l'Ami", year: null, author: "Tata Steel Chess Tournament", licence: PRESS, licenceUrl: null, source: 'https://tatasteelchess.com/en/news-media/jeroen-van-den-berg-passes-baton-erwin-lami' },
];
