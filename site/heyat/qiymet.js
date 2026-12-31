// The one table of money in the game, in manat. [value, 'real' | 'guess', source or reason]
// 'real' = read in an open source on 27.12.2026. 'guess' = our own number, change it freely.
(function (G) {
const HY = G.HY = G.HY || {};
const LAL = 'lalafo.az ads, 2026';
HY.PRICE = {
  start:        [500,  'real',  '500 on the card'],
  // moving about
  metro:        [0.60, 'real',  'apa.az 479105: metro 0.60 from 1.10.2025'],
  bus:          [0.60, 'real',  'apa.az 479105: cashless bus from 0.60'],
  card:         [2,    'guess', 'price of an empty travel card'],
  taxiNight:    [11,   'guess', 'bus station to the 8th km at night, by app price'],
  taxiAsk:      [20,   'guess', 'what a driver at the station asks first'],
  petrol:       [1.15, 'real',  'karavan.az: AI-92 1.15 a litre, 2.1.2026'],
  // home
  hostel:       [7,    'guess', 'one bed, one night'],
  room:         [200,  'real',  LAL + ': rooms 170 to 400 a month'],
  flat:         [350,  'real',  LAL + ': one room flats 270 to 400 a month'],
  flatNew:      [700,  'guess', 'new building near the centre; ads show 900 for two rooms'],
  buyFlat:      [95000,'guess', 'small flat, about 42 m2'],
  flatGrow:     [0.05, 'real',  'jam-news 2026: flats rose 12.4% while wages rose 7%; so 5% a year above the rest'],
  mortgageDown: [0.25, 'guess', 'first payment, share of the price'],
  mortgageRate: [0.08, 'guess', 'a year'],
  // food for a day
  food0:        [3,    'guess', 'bread, tea, an egg'],
  food1:        [8.5,   'guess', 'cooking at home, one doner now and then'],
  food2:        [15,   'guess', 'eating out once a day'],
  small:        [2.2,  'guess', 'a day: fares, soap, phone, a share of gas and light'],
  deposit:      [100,  'guess', 'given to the landlady on the first evening'],
  coat:         [75,   'guess', 'a used winter coat'],
  tooth:        [95,   'guess', 'one tooth, cheap clinic'],
  tea:          [1,    'guess', 'a glass of tea at a stall'],
  // things
  phone2:       [280,  'guess', 'used smartphone'],
  laptop:       [650,  'guess', 'used laptop'],
  guitar:       [170,  'guess', 'used guitar'],
  tools:        [220,  'guess', 'a box of hand tools'],
  moped:        [1300, 'guess', 'used moped'],
  carOld:       [4200, 'guess', 'Qoca, the first car'],
  carMid:       [16500,'guess', 'a decent used car'],
  licence:      [420,  'guess', 'driving school and exam'],
  sms:          [0.05, 'guess', 'one message'],
  call:         [0.10, 'guess', 'one call'],
  // pay, a month unless said otherwise
  wageMin:      [400,  'real',  'report.az: minimum wage 400 in 2026'],
  wageBaku:     [1381, 'real',  'abc.az 198259: average in Baku, 2025'],
  dish:         [600,  'real',  LAL + ': dishwasher 600, 20 a day'],
  cookHelp:     [650,  'real',  LAL + ': qutab cook 25 a day'],
  shop:         [580,  'guess', 'shop assistant, above the minimum'],
  porterDay:    [28,   'guess', 'a day of carrying at the market'],
  buildDay:     [36,   'guess', 'a day on a building site'],
  courier:      [1150, 'guess', 'ads say 1500 to 2200, before costs and empty hours'],
  taxi:         [1350, 'guess', 'ads say 1800 with their car, before fuel and fines'],
  // fines
  speed20:      [10,   'real',  'karavan.az fines 2025: up to 20 km/h over'],
  speed40:      [50,   'real',  'karavan.az: 21 to 40 over, 3 points'],
  speed60:      [150,  'real',  'karavan.az: more than 40 over, 4 points'],
  redLight:     [80,   'real',  'karavan.az: 80, 4 points; parliament spoke of 100 in 2024'],
  parking:      [40,   'real',  'karavan.az: 20 to 60'],
  belt:         [40,   'real',  'karavan.az'],
  phoneWheel:   [50,   'real',  'karavan.az'],
  noTicket:     [10,   'guess', 'riding without paying'],
  begging:      [30,   'guess', 'jam-news: fines for begging were raised, the sum is not given'],
  streetTrade:  [40,   'guess', 'selling on the pavement without permission'],
  impound:      [60,   'guess', 'getting a car back from the police yard'],
  fineLate:     [1.5,  'guess', 'a fine not paid in 30 days grows this many times'],
  points:       [10,   'guess', 'points that cost the licence; the source says 20, older rules 10'],
  // the years
  inflation:    [0.05, 'guess', 'a year, for prices and wages alike'],
};
HY.q = k => HY.PRICE[k][0];
})(globalThis);
