/**
 * HOW EACH WORLD CHAMPION WON THE TITLE (owner, 2026-12-29), for the table on /champions/list. Not every title was won in
 * a match: Botvinnik won a tournament, Karpov received the title, Anand won a knockout and then a tournament. Every score and
 * place is in docs/Features Development/champion-content/research (section 3 of each champion's file), from two sources.
 */
export const TITLE_WINS: Record<string, string> = {
  Sindarov: 'Beat Gukesh 7.5-5.5 in Geneva, 2026',
  Gukesh: 'Beat Ding Liren 7.5-6.5 in Singapore, 2024',
  Ding: 'Beat Nepomniachtchi in a rapid tiebreak in Astana, 2023',
  Carlsen: 'Beat Anand 6.5-3.5 in Chennai, 2013',
  Anand: 'Won the FIDE knockout in 2000, then the Mexico City tournament in 2007',
  Kramnik: 'Beat Kasparov 8.5-6.5 in London, 2000',
  Kasparov: 'Beat Karpov 13-11 in Moscow, 1985',
  Karpov: 'Was given the title in 1975, when Fischer did not defend it',
  Fischer: 'Beat Spassky 12.5-8.5 in Reykjavik, 1972',
  Spassky: 'Beat Petrosian 12.5-10.5 in Moscow, 1969',
  Petrosian: 'Beat Botvinnik 12.5-9.5 in Moscow, 1963',
  Tal: 'Beat Botvinnik 12.5-8.5 in Moscow, 1960',
  Smyslov: 'Beat Botvinnik 12.5-9.5 in Moscow, 1957',
  Botvinnik: 'Won the 1948 tournament, then rematches against Smyslov (1958) and Tal (1961)',
  Euwe: 'Beat Alekhine 15.5-14.5 in the Netherlands, 1935',
  Alekhine: 'Beat Capablanca 18.5-15.5 in Buenos Aires, 1927, and Euwe in 1937',
  Capablanca: 'Beat Lasker 9-5 in Havana, 1921',
  Lasker: 'Beat Steinitz 12-7 in New York, Philadelphia and Montreal, 1894',
  Steinitz: 'Beat Zukertort 12.5-7.5 in the United States, 1886',
};

/**
 * The FIDE champions of the years with two titles, who are not numbered in the classical line. From the Wikipedia pages of each
 * championship (read 2026-12-21 and 2026-12-29) and research/karpov.md, anand.md, kramnik.md.
 */
export const FIDE_CHAMPIONS: { years: string; name: string; how: string }[] = [
  { years: '1993-1999', name: 'Anatoly Karpov', how: 'Beat Jan Timman' },
  { years: '1999-2000', name: 'Alexander Khalifman', how: 'Won the knockout in Las Vegas' },
  { years: '2000-2002', name: 'Viswanathan Anand', how: 'Won the knockout in New Delhi and Tehran' },
  { years: '2002-2004', name: 'Ruslan Ponomariov', how: 'Won the knockout in Moscow' },
  { years: '2004-2005', name: 'Rustam Kasimdzhanov', how: 'Won the knockout in Tripoli' },
  { years: '2005-2006', name: 'Veselin Topalov', how: 'Won the tournament in San Luis' },
];

/** The classical title for women. Ju Wenjun's match against Vaishali has no date yet (World Chess, 3 December 2026). */
export const WOMENS_CHAMPION = 'Ju Wenjun';
