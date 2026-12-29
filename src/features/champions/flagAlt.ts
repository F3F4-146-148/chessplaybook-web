/** The text of a flag picture: the flag that is drawn, not the country beside it (Smyslov's row says USSR, the flag is Russia's). */
const FLAGS: Record<string, string> = {
  uz: 'Uzbekistan', in: 'India', cn: 'China', no: 'Norway', ru: 'Russia', us: 'the United States', am: 'Armenia',
  lv: 'Latvia', nl: 'the Netherlands', cu: 'Cuba', de: 'Germany', at: 'Austria',
};

export const flagAlt = (code: string): string => (FLAGS[code] ? `Flag of ${FLAGS[code]}` : 'Flag');
