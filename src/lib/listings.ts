/**
 * The agency's public ads on Indomio, as they were on `checked`.
 * One line for each: ad number, kind, zone, place, price, and what the ad's
 * title adds. `rent` means the price is for a month.
 */
export const checked = '2026-12-29';

export type Kind =
  'flat' | 'house' | 'building' | 'shop' | 'office' | 'industrial' | 'land';
export type Zone =
  'center' | 'east' | 'west' | 'suburbs' | 'halkidiki' | 'kilkis';
export type Name =
  | Kind
  | 'studio'
  | 'rooms2'
  | 'rooms3'
  | 'rooms4'
  | 'maisonette'
  | 'villa'
  | 'warehouse'
  | 'workshop'
  | 'plot';

/** Every place in Greek and English. */
const places = {
  kordelio: ['Ελευθέριο-Κορδελιό', 'Eleftherio-Kordelio'],
  panorama: ['Πανόραμα', 'Panorama'],
  paliouri: ['Παλιούρι', 'Paliouri'],
  kalamaria: ['Καλαμαριά', 'Kalamaria'],
  historic: ['Ιστορικό Κέντρο', 'Historic Center'],
  kassandreia: ['Κασσάνδρεια', 'Kassandreia'],
  sykies: ['Συκιές', 'Sykies'],
  fokaia: ['Νέα Φώκαια', 'Nea Fokaia'],
  diavata: ['Διαβατά', 'Diavata'],
  papafi: ['Παπάφη, Τούμπα', 'Papafi, Toumba'],
  epivates: ['Νέοι Επιβάτες', 'Neoi Epivates'],
  xirokrini: ['Ξηροκρήνη', 'Xirokrini'],
  oraiokastro: ['Ωραιόκαστρο', 'Oraiokastro'],
  elani: ['Ελάνη, Κασσάνδρα', 'Elani, Kassandra'],
  toumba: ['Κάτω Τούμπα', 'Kato Toumba'],
  silata: ['Νέα Σίλατα', 'Nea Silata'],
  dimitrios: ['Άγιος Δημήτριος', 'Agios Dimitrios'],
  pefka: ['Πεύκα', 'Pefka'],
  polichni: ['Πολίχνη', 'Polichni'],
  chortiatis: ['Χορτιάτης', 'Chortiatis'],
  voulgari: ['Βούλγαρη - Ντεπώ - Μαρτίου', 'Voulgari - Depo - Martiou'],
  neapoli: ['Νεάπολη', 'Neapoli'],
  efkarpia: ['Ευκαρπία', 'Efkarpia'],
  anopoli: ['Τσινάρι, Άνω Πόλη', 'Tsinari, Ano Poli'],
  pylaia: ['Πυλαία', 'Pylaia'],
  menemeni: ['Μενεμένη', 'Menemeni'],
  thermi: ['Θέρμη', 'Thermi'],
  plagia: ['Νέα Πλάγια', 'Nea Plagia'],
  vardaris: ['Βαρδάρης', 'Vardaris'],
  botsari: ['Μπότσαρη', 'Botsari'],
  echedoros: ['Εχέδωρος', 'Echedoros'],
  charilaou: ['Άγιος Νικόλαος, Χαριλάου', 'Agios Nikolaos, Charilaou'],
  dioikitirio: ['Διοικητήριο', 'Dioikitirio'],
  polychrono: ['Πολύχρονο', 'Polychrono'],
  whitetower: ['Λευκός Πύργος', 'White Tower'],
  downtown: ['Κέντρο Θεσσαλονίκης', 'Thessaloniki center'],
  stavroupoli: ['Νικόπολη, Σταυρούπολη', 'Nikopoli, Stavroupoli'],
  santa: ['Νέα Σάντα', 'Nea Santa'],
  ippokrateio: ['Ιπποκράτειο', 'Ippokrateio'],
  elvetia: ['Νέα Ελβετία, Χαριλάου', 'Nea Elvetia, Charilaou'],
  port: ['Λιμάνι, περιοχή ΦΙΞ', 'Port, FIX area'],
  ladadika: ['Λαδάδικα', 'Ladadika'],
  afytos: ['Άφυτος', 'Afytos'],
  triada: ['Αγία Τριάδα, Φάληρο', 'Agia Triada, Faliro'],
  metamorfosi: ['Μεταμόρφωση', 'Metamorfosi'],
} as const;

const ads = `
10022083 rooms2 west kordelio 82500
12496105 maisonette suburbs panorama 445000
10938279 maisonette halkidiki paliouri 80000
9992889 rooms4 east kalamaria 300000
11406547 studio center historic 85000
10330805 house halkidiki kassandreia 260000
9944371 maisonette west sykies 165000
11508665 house halkidiki fokaia 467500
13000123 rooms4 west diavata 144500
10113409 building center historic 640000
12423813 rooms3 east papafi 139000
12849055 maisonette suburbs epivates 245000
12259947 rooms3 center xirokrini 100000
12453657 maisonette west oraiokastro 176000
11768315 rooms4 west kordelio 99000
11454561 house halkidiki elani 310000
12984091 rooms3 center xirokrini 98000
6820961 rooms3 east toumba 86000
10550243 building halkidiki silata 320000
10004121 rooms2 center dimitrios 68255
11975397 maisonette suburbs pefka 205000
12371531 rooms3 west polichni 100000
12751785 maisonette suburbs chortiatis 140000
12675565 rooms2 east voulgari 85000
8072481 rooms4 west neapoli 80000
3448205 warehouse west efkarpia 420000
12416241 rooms3 center anopoli 69000
12806565 office suburbs pylaia 9000 rent
10880783 land west menemeni 3300000
10973657 house suburbs chortiatis 235000
12371545 land suburbs thermi 275000
5711797 building halkidiki plagia 600000
10016343 office center vardaris 206000
12461723 industrial west kordelio 800000
12984179 shop center vardaris 160000
10880757 shop east voulgari 85000
6835765 building center vardaris 1750000
5875261 shop west neapoli 107000
4952645 rooms4 east botsari 335000 renovate
12889945 building suburbs pylaia 35000 rent
4724387 industrial west echedoros 260000
12751961 shop east charilaou 27200
12442997 land suburbs panorama 445000
12877737 office suburbs pylaia 6600 rent
6865531 building halkidiki fokaia 1500000
12889741 office suburbs pylaia 2500 rent
5705579 workshop west echedoros 640000
202651 building center dioikitirio 1600000 renovate
12765719 shop west menemeni 8000 rent
3932133 warehouse center historic 500 rent
10484359 land suburbs pylaia 560000
5323105 villa halkidiki polychrono 4200000 renovate
125229 flat center whitetower 750000
12765663 office center historic 20000 rent
12636309 shop center downtown 214000
7369275 industrial west stavroupoli 2500000
3932977 industrial kilkis santa 4000000
12620151 shop center historic 9000 rent
3933059 industrial kilkis santa 40000 rent
4500111 shop east ippokrateio 118000
2232137 shop east toumba 250000
10961605 shop center dioikitirio 99000
110624 building center historic 15000 rent
2175243 building center historic 3200000 renovate
891567 shop east elvetia 1000000
11407495 shop east kalamaria 9000 rent
12040123 shop east voulgari 320000
3932555 industrial kilkis santa 3000 rent
3932631 industrial kilkis santa 350000
6960155 land halkidiki fokaia 580000
12593993 building center xirokrini 4000000 renovate
10647899 building center port 1250000
7366481 office suburbs pylaia 4500 rent
2756321 building center dioikitirio 220000 renovate
110725 building center ladadika 15000 rent
202634 shop east voulgari 1150000
7366251 land halkidiki afytos 400000
6556049 building suburbs thermi 1750000
4651811 building center historic 10000 rent renovate
6838797 building center vardaris 600000 renovate
4458431 building east triada 800000 renovate
7369341 building center historic 950000 renovate
12616569 shop east kalamaria 8500 rent
1088007 building center historic 25000 rent renovate
2211849 shop center historic 600000
6259721 building west menemeni 14600 rent
4011045 building east triada 4350000 renovate
11869479 warehouse east triada 220000
4460791 building east triada 980000 renovate
3991437 plot center vardaris 950000
2349451 land halkidiki metamorfosi 4000000
`;

const kinds: Partial<Record<Name, Kind>> = {
  studio: 'flat',
  rooms2: 'flat',
  rooms3: 'flat',
  rooms4: 'flat',
  maisonette: 'house',
  villa: 'house',
  warehouse: 'industrial',
  workshop: 'industrial',
  plot: 'land',
};

/** The ads whose only picture is a screenshot of a map. */
const noPhoto = ['2232137', '6960155'];

export const listings = ads
  .trim()
  .split('\n')
  .map((line) => {
    const [id, name, zone, place, price, ...more] = line.split(' ');
    return {
      id,
      name: name as Name,
      kind: kinds[name as Name] ?? (name as Kind),
      zone: zone as Zone,
      place: places[place as keyof typeof places],
      price: Number(price),
      rent: more.includes('rent'),
      renovate: more.includes('renovate'),
      // The first photo of the ad, in public/ads.
      photo: noPhoto.includes(id) ? undefined : `ads/${id}.webp`,
      url: `https://www.indomio.gr/aggelies/${id}/`,
    };
  })
  // Sales first, then rents, each from the cheapest up.
  .sort((a, b) => Number(a.rent) - Number(b.rent) || a.price - b.price);

/** The ones that open the list, for their photos: a bit of everything. */
const first = [
  '10973657',
  '10113409',
  '5323105',
  '13000123',
  '4458431',
  '12442997',
  '6865531',
  '891567',
  '12423813',
];
export const shown = [
  ...first.map((id) => listings.find((one) => one.id === id)!),
  ...listings.filter((one) => !first.includes(one.id)),
];

export type Listing = (typeof listings)[number];
