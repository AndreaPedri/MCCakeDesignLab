export interface SubOption {
  id: string;
  label: string;
  shortLabel: string;
  image: string;
  color: string;
  accentColor: string;
  secondaryColor?: string;
  hasSeeds?: boolean;
  /** Optional future PNG layer slot for seamless photography replacement */
  layerImage?: string;
}

export interface CakeBaseOption {
  id: string;
  name: string;
  shortName: string;
  description: string;
  image: string;
  spongeTop: string;
  spongeMain: string;
  spongeDark: string;
  crumbColor: string;
  crustColor: string;
  crumbHighlight: string;
  hasZest?: boolean;
  layerImage?: string;
}

export interface CakeFillingOption {
  id: string;
  name: string;
  shortName: string;
  description: string;
  image: string;
  creamLight: string;
  creamMain: string;
  creamDark: string;
  hasSpecks?: 'vanilla' | 'pistachio' | 'hazelnut';
  subOptions?: SubOption[];
  layerImage?: string;
}

export type TopperKind = 'drip' | 'fruit' | 'drops' | 'pralines' | 'crumble' | 'jam';

export interface CakeTopperOption {
  id: string;
  name: string;
  shortName: string;
  description: string;
  kind: TopperKind;
  image: string;
  color: string;
  accentColor: string;
  glossColor: string;
  hasSeeds?: boolean;
  subOptions?: SubOption[];
  layerImage?: string;
}

export interface CakeSelection {
  baseId: string | null;
  fillingId: string | null;
  fillingSubId: string | null;
  toppers: Array<{
    id: string;
    subId: string | null;
  }>;
}

export interface CakeOrderDetails {
  date: string;
  guests: string;
  notes: string;
}

export const BAKERY_CONTACT = {
  brandName: 'MC Cake Design Lab',
  ownerName: 'Martina Compagnoni',
  // Verificare con Martina: Via Ori 14 vs Via Roma 34 su Google Maps
  address: 'Via Ori 14, 41011 Campogalliano (MO)',
  phoneDisplay: '+39 366 732 7228',
  whatsappNumber: '393667327228',
  email: 'martina.compagnoni96@gmail.com',
  instagramHandle: '@mc_cakedesignlab',
  instagramUrl: 'https://www.instagram.com/mc_cakedesignlab/',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=Via+Ori+14,+41011+Campogalliano+MO,+Italy&output=embed',
  mapsExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=Via+Ori+14,+41011+Campogalliano+MO,+Italy',
  ratingSummary: '4,8 su Google (18 recensioni)',
  reviewQuote: 'Le torte di Martina non sono solo bellissime, ma anche buonissime!',
  foundedDate: '11 febbraio 2022',
};

export const LOGO_URL = '/images/logo-mc.jpg';
export const HERO_IMAGE_URL = '/images/hero-torta.png';
export const ABOUT_IMAGE_URL = '/images/martina-chi-sono.png';

export const BAKERY_MEDIA = {
  heroCake: HERO_IMAGE_URL,
  heroCakeAlt: 'Torta artigianale di compleanno realizzata da MC Cake Design Lab',
  martinaPortrait: ABOUT_IMAGE_URL,
  martinaPortraitAlt: 'Martina Compagnoni nel suo laboratorio MC Cake Design Lab',
};

export const GOOGLE_REVIEWS: string[] = [
  'Martina troppo gentile e disponibile, fa delle torte che sono delle stupende opere d’arte squisite… davvero la migliore!',
  'Martina ha realizzato la torta di matrimonio dei nostri sogni, era splendida e buonissima esattamente come la volevamo, lei una ragazza super carina e disponibile, non possiamo far altro che consigliarla!!',
  'Torta di compleanno davvero bellissima e buonissima! Decorata con molta cura, fresca e con ingredienti di qualità. È piaciuta a tutti gli invitati, sia per l’aspetto che per il gusto. Servizio gentile e puntuale. Consigliatissima!',
  'Le torte di Martina non sono solo bellissime, ma anche buonissime! Se volete una torta per un evento speciale, saprà consigliarvi ed esaudire i vostri desideri.',
  'Mi affido a Martina da 4 anni per compleanni e festività e ogni torta è sempre meravigliosa! Buonissime, bellissime e con decorazioni curate nei minimi dettagli. Lei è dolcissima, super disponibile e riesce sempre a realizzare tutto alla perfezione. Consigliatissima!',
  'Negli ultimi anni ho sempre preso le torte per i miei eventi da Martina e non sono mai stata delusa. Torte bellissime ma soprattutto buonissime. Gli ospiti sono sempre contenti e fanno il bis.',
  'Mi è stato regalato un workshop di Cake Design presso questa pasticceria e devo proprio dire che è stata una bellissima esperienza! Martina è stata veramente molto gentile e disponibile e grazie alla sua guida siamo riuscite a fare anche delle belle torte. Oltre al divertimento le torte erano veramente buonissime! Stra consiglio questa pasticceria!',
  'Torta molto bella e molto buona!',
  'Prodotti bellissimi e buonissimi. Scelta molto ampia e Martina è sempre disponibile, complimenti per tutto!',
  'Torta spettacolare in tutti i sensi, sia visivamente che per il gusto. Lei super disponibile e professionale!',
  'Pasticceria al top della categoria',
  'Torta compleanno Zeno 2 anni bellissima e veramente buona',
  'Creatività e professionalità al primo posto, sempre tutto ottimo, super consigliato!',
  'Biscotti e torta di qualità, impeccabile in tutto',
];

export const MAX_TOPPERS = 3;

export const CAKE_BASES: CakeBaseOption[] = [
  {
    id: 'vaniglia',
    name: 'Sponge cake alla vaniglia',
    shortName: 'Vaniglia',
    description:
      'Pan di Spagna morbido e umido profumato alla vaniglia, delicato ed equilibrato con ogni crema.',
    image: '/src/assets/images/base_vanilla.jpg',
    spongeTop: '#F3DBA8',
    spongeMain: '#E8C582',
    spongeDark: '#C89E54',
    crumbColor: '#B58942',
    crustColor: '#D49E52',
    crumbHighlight: '#FAF0CF',
  },
  {
    id: 'cacao',
    name: 'Sponge cake al cacao',
    shortName: 'Cacao',
    description:
      'Base soffice e intensa al cacao amaro, ideale per gli amanti del cioccolato e dei contrasti con la frutta.',
    image: '/src/assets/images/base_cocoa.jpg',
    spongeTop: '#5E3D2F',
    spongeMain: '#472B20',
    spongeDark: '#2E1A13',
    crumbColor: '#25140E',
    crustColor: '#3A2118',
    crumbHighlight: '#7A5342',
  },
  {
    id: 'limone',
    name: 'Sponge cake al limone',
    shortName: 'Limone',
    description:
      'Impasto leggero e profumato agli agrumi, perfetto per torte fresche e non troppo dolci.',
    image: '/src/assets/images/base_lemon.jpg',
    spongeTop: '#F7E9B2',
    spongeMain: '#EED98C',
    spongeDark: '#D2B55A',
    crumbColor: '#C5A246',
    crustColor: '#D7B858',
    crumbHighlight: '#FFF8D9',
    hasZest: true,
  },
  {
    id: 'red-velvet',
    name: 'Red velvet',
    shortName: 'Red velvet',
    description:
      'Base vellutata dal tipico colore rosso rubino con una lieve nota di cacao, ottima con creme fresche.',
    image: '/src/assets/images/base_red_velvet.jpg',
    spongeTop: '#A43038',
    spongeMain: '#8A212A',
    spongeDark: '#5E121A',
    crumbColor: '#4A0C12',
    crustColor: '#6D1820',
    crumbHighlight: '#C94C56',
  },
];

export const CAKE_FILLINGS: CakeFillingOption[] = [
  {
    id: 'pasticciera',
    name: 'Crema pasticciera classica',
    shortName: 'Pasticciera classica',
    description:
      'La crema tradizionale della pasticceria, vellutata e profumata alla vaniglia.',
    image: '/src/assets/images/filling_pasticciera.jpg',
    creamLight: '#FFEAB0',
    creamMain: '#F4CE74',
    creamDark: '#D8A845',
  },
  {
    id: 'pasticciera-cioccolato',
    name: 'Crema pasticciera al cioccolato',
    shortName: 'Pasticciera al cioccolato',
    description:
      'Crema pasticciera avvolgente arricchita con cioccolato, morbida e golosa.',
    image: '/src/assets/images/filling_pasticciera_choco.jpg',
    creamLight: '#7A4E3B',
    creamMain: '#523022',
    creamDark: '#311A12',
  },
  {
    id: 'chantilly',
    name: 'Crema chantilly',
    shortName: 'Chantilly',
    description:
      'Crema leggera e spumosa a base di panna fresca e vaniglia, delicatissima al palato.',
    image: '/src/assets/images/filling_chantilly.jpg',
    creamLight: '#FFFFFF',
    creamMain: '#FAF3E7',
    creamDark: '#E6D8C3',
    hasSpecks: 'vanilla',
  },
  {
    id: 'mascarpone',
    name: 'Cremoso al mascarpone',
    shortName: 'Mascarpone',
    description:
      'Farcitura soffice e avvolgente al mascarpone, ricca ma bilanciata.',
    image: '/src/assets/images/filling_mascarpone.jpg',
    creamLight: '#FFFDF9',
    creamMain: '#F6EEE1',
    creamDark: '#E2D3BE',
  },
  {
    id: 'pistacchio',
    name: 'Cremoso al pistacchio',
    shortName: 'Pistacchio',
    description: 'Crema vellutata dal gusto intenso e rotondo di pistacchio.',
    image: '/src/assets/images/filling_pistachio.jpg',
    creamLight: '#CFD7A6',
    creamMain: '#B2BE7C',
    creamDark: '#879651',
    hasSpecks: 'pistachio',
  },
  {
    id: 'nocciola',
    name: 'Cremoso alla nocciola',
    shortName: 'Nocciola',
    description: 'Crema morbida e profumata alla nocciola tostata.',
    image: '/src/assets/images/filling_hazelnut.jpg',
    creamLight: '#DFBE9D',
    creamMain: '#C39972',
    creamDark: '#9A6F49',
    hasSpecks: 'hazelnut',
  },
  {
    id: 'lemon-curd',
    name: 'Lemon curd',
    shortName: 'Lemon curd',
    description:
      'Crema inglese al succo di limone, fresca, vivace e leggermente agrumata.',
    image: '/src/assets/images/filling_lemon_curd.jpg',
    creamLight: '#FFE670',
    creamMain: '#F6C82F',
    creamDark: '#D29B10',
  },
  {
    id: 'ganache',
    name: 'Ganache al cioccolato',
    shortName: 'Ganache',
    description:
      'Emulsione lucida e corposa di cioccolato e panna, disponibile al cioccolato bianco, al latte o fondente.',
    image: '/src/assets/images/filling_ganache_dark.jpg',
    creamLight: '#6A4030',
    creamMain: '#422318',
    creamDark: '#26120B',
    subOptions: [
      {
        id: 'bianco',
        label: 'Ganache al cioccolato bianco',
        shortLabel: 'Bianco',
        image: '/src/assets/images/ganache_white_v2.jpg',
        color: '#F5E7CE',
        accentColor: '#DFC7A0',
        secondaryColor: '#FFFDF7',
      },
      {
        id: 'latte',
        label: 'Ganache al cioccolato al latte',
        shortLabel: 'Latte',
        image: '/src/assets/images/ganache_milk_v2.jpg',
        color: '#8D583B',
        accentColor: '#633923',
        secondaryColor: '#BA8566',
      },
      {
        id: 'fondente',
        label: 'Ganache al cioccolato fondente',
        shortLabel: 'Fondente',
        image: '/src/assets/images/filling_ganache_dark.jpg',
        color: '#3F2116',
        accentColor: '#241009',
        secondaryColor: '#6D4334',
      },
    ],
  },
];

export const CAKE_TOPPERS: CakeTopperOption[] = [
  {
    id: 'coulis',
    name: 'Coulis di frutta',
    shortName: 'Coulis',
    description:
      'Salsa fluida e naturale di frutta fresca passata, aggiunge una nota vivace e leggermente acidula.',
    kind: 'drip',
    image: '/src/assets/images/topper_coulis_raspberry.jpg',
    color: '#A91F3E',
    accentColor: '#6D0D25',
    glossColor: '#F38AA1',
    subOptions: [
      {
        id: 'fragola',
        label: 'Coulis di fragola',
        shortLabel: 'Fragola',
        image: '/src/assets/images/coulis_strawberry_v2.jpg',
        color: '#CF2B3B',
        accentColor: '#8B1421',
        secondaryColor: '#FF98A0',
      },
      {
        id: 'lamponi',
        label: 'Coulis di lamponi',
        shortLabel: 'Lamponi',
        image: '/src/assets/images/topper_coulis_raspberry.jpg',
        color: '#A81C3E',
        accentColor: '#690C24',
        secondaryColor: '#F28AA4',
      },
      {
        id: 'frutti-di-bosco',
        label: 'Coulis ai frutti di bosco',
        shortLabel: 'Frutti di bosco',
        image: '/src/assets/images/coulis_berries_v3.jpg',
        color: '#5C214A',
        accentColor: '#360F2B',
        secondaryColor: '#B572A1',
      },
      {
        id: 'passion-fruit',
        label: 'Coulis al passion fruit',
        shortLabel: 'Passion fruit',
        image: '/src/assets/images/coulis_passion_v2.jpg',
        color: '#EDA415',
        accentColor: '#B87206',
        secondaryColor: '#FFDF7D',
        hasSeeds: true,
      },
    ],
  },
  {
    id: 'frutta-fresca',
    name: 'Frutta fresca di stagione',
    shortName: 'Frutta fresca',
    description:
      "Selezione di frutta fresca di giornata scelta in base al periodo dell'anno.",
    kind: 'fruit',
    image: '/src/assets/images/topper_fresh_fruit.jpg',
    color: '#C82A43',
    accentColor: '#38466E',
    glossColor: '#FF9BAE',
  },
  {
    id: 'marmellata',
    name: 'Marmellata di frutta',
    shortName: 'Marmellata',
    description:
      'Confettura morbida e profumata che lega base e crema con una dolcezza naturale.',
    kind: 'jam',
    image: '/src/assets/images/topper_jam.jpg',
    color: '#A13426',
    accentColor: '#6E1E14',
    glossColor: '#E88B72',
  },
  {
    id: 'caramello-salato',
    name: 'Caramello salato',
    shortName: 'Caramello salato',
    description:
      'Salsa ambrata e cremosa al caramello con un pizzico di sale che ne esalta il gusto.',
    kind: 'drip',
    image: '/src/assets/images/topper_caramel.jpg',
    color: '#C98332',
    accentColor: '#8B5014',
    glossColor: '#F6CC85',
  },
  {
    id: 'pasta-pistacchi',
    name: 'Pasta di pistacchi',
    shortName: 'Pasta pistacchi',
    description:
      'Crema pura e concentrata di pistacchi per un tocco intenso e raffinato.',
    kind: 'drip',
    image: '/src/assets/images/topper_pistachio_paste.jpg',
    color: '#739030',
    accentColor: '#485E17',
    glossColor: '#B9CF72',
  },
  {
    id: 'pasta-nocciole',
    name: 'Pasta di nocciole',
    shortName: 'Pasta nocciole',
    description:
      'Crema densa di nocciole tostate dal gusto pieno e avvolgente.',
    kind: 'drip',
    image: '/src/assets/images/topper_hazelnut_paste.jpg',
    color: '#A7774B',
    accentColor: '#754C29',
    glossColor: '#DFBA94',
  },
  {
    id: 'nutella',
    name: 'Nutella',
    shortName: 'Nutella',
    description: "L'inconfondibile crema spalmabile alle nocciole e cacao.",
    kind: 'drip',
    image: '/src/assets/images/topper_nutella.jpg',
    color: '#4F2B1A',
    accentColor: '#2D150A',
    glossColor: '#916049',
  },
  {
    id: 'gocce-cioccolato',
    name: 'Gocce di cioccolato fondente',
    shortName: 'Gocce fondente',
    description:
      'Piccole gocce di cioccolato fondente che regalano un leggero tocco croccante.',
    kind: 'drops',
    image: '/src/assets/images/topper_choco_drops.jpg',
    color: '#341C13',
    accentColor: '#1B0D08',
    glossColor: '#734B3C',
  },
  {
    id: 'praline',
    name: 'Praline di cioccolato',
    shortName: 'Praline',
    description:
      'Piccole perle croccanti ricoperte di cioccolato fondente o bianco.',
    kind: 'pralines',
    image: '/src/assets/images/topper_pralines.jpg',
    color: '#442619',
    accentColor: '#F3E9D8',
    glossColor: '#8B624F',
    subOptions: [
      {
        id: 'fondente',
        label: 'Praline di cioccolato fondente',
        shortLabel: 'Fondente',
        image: '/src/assets/images/pralines_dark_v2.jpg',
        color: '#3D2216',
        accentColor: '#1C0E08',
        secondaryColor: '#7E5442',
      },
      {
        id: 'bianche',
        label: 'Praline di cioccolato bianco',
        shortLabel: 'Bianche',
        image: '/src/assets/images/pralines_white_v3.jpg',
        color: '#F5EDE0',
        accentColor: '#D6C4AA',
        secondaryColor: '#FFFFFF',
      },
    ],
  },
  {
    id: 'granella',
    name: 'Granella',
    shortName: 'Granella',
    description:
      'Pezzetti croccanti di nocciole o pistacchi tostati per dare consistenza a ogni fetta.',
    kind: 'crumble',
    image: '/src/assets/images/topper_granella.jpg',
    color: '#C99F65',
    accentColor: '#8DA348',
    glossColor: '#EAD0A6',
    subOptions: [
      {
        id: 'nocciole',
        label: 'Granella di nocciole',
        shortLabel: 'Nocciole',
        image: '/src/assets/images/topper_granella_hazelnut.jpg',
        color: '#C89B62',
        accentColor: '#8A5E2E',
        secondaryColor: '#EBD1AB',
      },
      {
        id: 'pistacchi',
        label: 'Granella di pistacchi',
        shortLabel: 'Pistacchi',
        image: '/src/assets/images/topper_granella_pistachio.jpg',
        color: '#8EA842',
        accentColor: '#566E1D',
        secondaryColor: '#CBD97E',
      },
    ],
  },
];

export const DEFAULT_CAKE_SELECTION: CakeSelection = {
  baseId: 'vaniglia',
  fillingId: 'chantilly',
  fillingSubId: null,
  toppers: [{ id: 'coulis', subId: 'lamponi' }],
};

export const EMPTY_CAKE_SELECTION: CakeSelection = {
  baseId: null,
  fillingId: null,
  fillingSubId: null,
  toppers: [],
};
