import type { CakeSelection } from '../data/bakeryData';
import {
  buildWhatsAppMessage,
  formatCakeSummary,
  resolveBase,
  resolveFilling,
  resolveToppers,
} from './cakeLogic';

export type ChatIntent =
  | 'greeting'
  | 'smalltalk'
  | 'thanks'
  | 'cake_opinion'
  | 'recommendations'
  | 'pricing'
  | 'timing'
  | 'portions'
  | 'allergies'
  | 'decorations'
  | 'logistics'
  | 'about_iad'
  | 'instagram'
  | 'fallback';

export interface SmartChatReply {
  intent: ChatIntent;
  text: string;
  includeWhatsAppButton?: boolean;
  whatsappText?: string;
  suggestContactForm?: boolean;
  typingMs: number;
}

export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getTypingDelay(replyText: string): number {
  const scaled = 450 + Math.round(replyText.length * 3.8);
  return Math.max(450, Math.min(1100, scaled));
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

export function pickVariant<T>(
  variants: T[],
  intent: ChatIntent,
  historyCounters: Partial<Record<ChatIntent, number>>
): T {
  const idx = historyCounters[intent] ?? 0;
  historyCounters[intent] = idx + 1;
  return variants[idx % variants.length];
}

function buildPairingComment(selection: CakeSelection): string | null {
  const base = resolveBase(selection.baseId);
  const { filling, sub: fillingSub } = resolveFilling(
    selection.fillingId,
    selection.fillingSubId
  );
  const toppers = resolveToppers(selection.toppers);
  const summary = formatCakeSummary(selection);

  if (!base && !filling && toppers.length === 0) {
    return null;
  }

  if (!base) {
    return `Hai già scelto delle belle note golose (${summary}): ti manca solo una base! Per questo abbinamento di solito sta benissimo una sponge alla vaniglia o al cacao.`;
  }
  if (!filling) {
    return `Ottimo punto di partenza con ${base.shortName}! Prova ad aggiungere una farcitura cremosa — chantilly, mascarpone o ganache cambiano subito il carattere della torta.`;
  }

  const topperIds = toppers.map((t) => t.topper.id);
  const topperSubs = toppers.map((t) => t.sub?.id).filter(Boolean);
  const hasBerry =
    topperSubs.includes('lamponi') ||
    topperSubs.includes('fragola') ||
    topperSubs.includes('frutti-di-bosco') ||
    topperIds.includes('frutta-fresca');
  const hasPassion = topperSubs.includes('passion-fruit');
  const hasPistachio =
    filling.id === 'pistacchio' ||
    topperIds.includes('pasta-pistacchi') ||
    topperSubs.includes('pistacchi');
  const hasChocolate =
    base.id === 'cacao' ||
    filling.id === 'ganache' ||
    filling.id === 'pasticciera-cioccolato' ||
    topperIds.includes('nutella') ||
    topperIds.includes('gocce-cioccolato');

  if (base.id === 'red-velvet' && (filling.id === 'mascarpone' || filling.id === 'chantilly')) {
    return `Che classe! ${summary}: Red velvet con ${filling.shortName.toLowerCase()} è un grande classico che conquista proprio tutti, morbido e mai troppo pesante.`;
  }
  if (hasChocolate && hasPassion) {
    return `Bellissimo contrasto! ${summary}: il dolce del cioccolato insieme alla nota fresca e leggermente acida del passion fruit funziona alla grande.`;
  }
  if (hasPistachio && hasBerry) {
    return `Abbinamento da applausi: ${summary}. Pistacchio e frutti rossi è uno dei gusti più eleganti e bilanciati che puoi scegliere!`;
  }
  if (base.id === 'limone' && (filling.id === 'lemon-curd' || fillingSub?.id === 'bianco' || filling.id === 'chantilly')) {
    return `Super fresca e luminosa! ${summary} è l’ideale per chi ama le torte profumate, leggere e primaverili.`;
  }
  if (hasChocolate && (topperIds.includes('caramello-salato') || filling.id === 'nocciola')) {
    return `Golosissima! ${summary} è una coccola vera: il contrasto avvolgente tra cacao, caramello o nocciola fa sempre fare il bis.`;
  }
  if (hasBerry && (filling.id === 'chantilly' || filling.id === 'mascarpone')) {
    return `Una certezza: ${summary}. Morbida, fresca e bilanciata — perfetta sia per adulti che per bambini!`;
  }

  return `Bella combinazione! ${summary} ha un bell’equilibrio tra morbidezza e carattere. Se vuoi, te la confermo volentieri su WhatsApp in base alla stagione.`;
}

export function detectChatIntent(rawInput: string): ChatIntent {
  const q = normalizeText(rawInput);

  if (
    includesAny(q, [
      'com e',
      'come e',
      'sta bene',
      'stanno bene',
      'abbinament',
      'mia torta',
      'ti piace',
      'che ne pensi',
      'scrivimi con la mia',
      'riepilog',
    ])
  ) {
    return 'cake_opinion';
  }

  if (
    includesAny(q, [
      'grazie',
      'perfetto',
      'gentilissim',
      'a presto',
      'ciao ciao',
      'va bene grazie',
      'ottimo grazie',
    ]) ||
    q === 'ok' ||
    q === 'ok perfetto'
  ) {
    return 'thanks';
  }

  if (
    includesAny(q, [
      'come stai',
      'tutto bene',
      'chi sei',
      'sei un robot',
      'sei un bot',
      'sei ai',
      'intelligenza artificiale',
      'sei martina',
    ])
  ) {
    return 'smalltalk';
  }

  if (
    includesAny(q, [
      'glutin',
      'celiach',
      'celiac',
      'lattos',
      'vegan',
      'uova',
      'allerg',
      'intolleran',
      'frutta secca',
      'senza latte',
    ])
  ) {
    return 'allergies';
  }

  if (
    includesAny(q, [
      'prezz',
      'costa',
      'costo',
      'quanto viene',
      'quanto costa',
      'euro',
      'preventiv',
      'budget',
    ])
  ) {
    return 'pricing';
  }

  if (
    includesAny(q, [
      'quanto prima',
      'preavvis',
      'tempist',
      'giorni',
      'fretta',
      'urgent',
      'domani',
      'sabato',
      'domenica',
      'last minute',
      'quando ordin',
    ])
  ) {
    return 'timing';
  }

  if (
    includesAny(q, [
      'quante person',
      'per quant',
      'persone',
      'ospit',
      'fette',
      'kg',
      'chili',
      'piani',
      'grandezza',
      'dimension',
      'porzion',
    ])
  ) {
    return 'portions';
  }

  if (
    includesAny(q, [
      'compleann',
      'battesim',
      'laurea',
      'matrimoni',
      'comunion',
      'anniversari',
      'tema',
      'fiori',
      'colori',
      'dedica',
      'scritta',
      'pasta di zucchero',
      'candeline',
      'decoraz',
    ])
  ) {
    return 'decorations';
  }

  if (
    includesAny(q, [
      'consigli',
      'gusti',
      'gusto',
      'fresc',
      'estiv',
      'stagion',
      'preferit',
      'piu richiest',
      'frutta',
      'cosa mi',
    ])
  ) {
    return 'recommendations';
  }

  if (
    includesAny(q, [
      'dove',
      'indirizz',
      'campogallian',
      'modena',
      'consegn',
      'ritir',
      'orari',
      'aperti',
      'pagar',
      'pagament',
      'accont',
      'satispay',
      'bonific',
    ])
  ) {
    return 'logistics';
  }

  if (
    includesAny(q, ['iad', 'martina', 'laboratori', 'casa', 'chi fa', 'impresa alimentare'])
  ) {
    return 'about_iad';
  }

  if (includesAny(q, ['instagram', 'foto', 'esempi', 'social', 'lavori'])) {
    return 'instagram';
  }

  if (
    includesAny(q, [
      'ciao',
      'buongiorn',
      'buonasera',
      'buon pomeriggio',
      'salve',
      'ehi',
      'hey',
      'eccomi',
    ])
  ) {
    return 'greeting';
  }

  return 'fallback';
}

export function getSmartChatReply(
  rawInput: string,
  selection: CakeSelection,
  historyCounters: Partial<Record<ChatIntent, number>> = {}
): SmartChatReply {
  const q = normalizeText(rawInput);
  const intent = detectChatIntent(rawInput);
  const hasCake = Boolean(selection.baseId || selection.fillingId);
  const summary = formatCakeSummary(selection);
  const defaultWa = hasCake
    ? buildWhatsAppMessage(selection)
    : 'Ciao Martina! Vorrei chiederti informazioni per una torta artigianale.';

  let text = '';
  let includeWhatsAppButton = false;
  let whatsappText: string | undefined;
  let suggestContactForm = false;

  switch (intent) {
    case 'greeting': {
      const timeWord = q.includes('buongiorn')
        ? 'Buongiorno!'
        : q.includes('buonasera')
        ? 'Buonasera!'
        : q.includes('buon pomeriggio')
        ? 'Buon pomeriggio!'
        : 'Ciao!';
      text = pickVariant(
        [
          `${timeWord} Che piacere sentirti! Hai già in mente una festa da festeggiare o stai curiosando tra i gusti?`,
          `${timeWord} Benvenuta/o nel laboratorio. Dimmi pure che occasione è o se vuoi un consiglio veloce su un abbinamento!`,
          `${timeWord} Raccontami pure la torta che ti immagini: posso aiutarti con gusti, tempistiche o prepararti il messaggio per Martina.`,
        ],
        intent,
        historyCounters
      );
      break;
    }

    case 'smalltalk': {
      text = pickVariant(
        [
          'Tutto benissimo! Qui si parla di torte — non sono Martina in persona ma ti aiuto volentieri con i dubbi veloci e poi ti passo subito a lei su WhatsApp.',
          'Alla grande, profumo di vaniglia nell’aria! Sono il piccolo aiuto-pasticceria del sito: rispondo al volo sulle informazioni base e per ogni dettaglio preciso ti metto in contatto con Martina.',
          'Tutto bene grazie! Non sono un robot freddo e non sono neppure Martina al telefono: sono solo la guida gentile del laboratorio per farti risparmiare tempo prima di scriverle.',
        ],
        intent,
        historyCounters
      );
      break;
    }

    case 'thanks': {
      text = pickVariant(
        [
          'Figurati, è un piacere! Quando vuoi, basta un clic per scrivere a Martina su WhatsApp. Buona festa!',
          'Di niente! Se ti viene in mente un’altra domanda sono qui. A presto!',
          'Perfetto allora! Ti lascio divertirti con la composizione della tua torta — ci si sente per le candeline!',
        ],
        intent,
        historyCounters
      );
      break;
    }

    case 'cake_opinion': {
      const comment = buildPairingComment(selection);
      if (comment) {
        text = comment;
        includeWhatsAppButton = true;
        whatsappText = buildWhatsAppMessage(selection);
      } else {
        text = pickVariant(
          [
            'Non hai ancora composto la torta nel Menù! Prova a scegliere una base e una farcitura: poi ti dico volentieri cosa ne penso.',
            'Vai nella scheda Menù e scegli almeno base e farcitura: così posso darti un parere sincero sul tuo abbinamento!',
          ],
          intent,
          historyCounters
        );
      }
      break;
    }

    case 'recommendations': {
      text = pickVariant(
        [
          'Se cerchi qualcosa di fresco: sponge al limone con chantilly e coulis di lamponi non sbaglia mai. Per chi ama il goloso: cacao con ganache al latte e granella di nocciole!',
          'Uno degli abbinamenti più amati è Red velvet con cremoso al mascarpone e frutta fresca di stagione. Se invece adori il pistacchio, provalo con i lamponi: è un contrasto stupendo!',
          'In base alla stagione Martina consiglia sempre la frutta migliore del momento: in generale crema chantilly, mascarpone o lemon curd danno un risultato leggero e delicatissimo.',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = defaultWa;
      break;
    }

    case 'pricing': {
      text = pickVariant(
        [
          'Non ci sono prezzi fissi perché ogni torta è fatta su misura: cambia in base a porzioni, ingredienti scelti e complessità della decorazione. Scrivimi su WhatsApp col riepilogo e ti preparo un preventivo preciso!',
          'Il preventivo lo fa sempre Martina su misura per la tua festa (porzioni, farciture e stile decorativo). Se mandi già i gusti dal Menù riesce a risponderti molto più in fretta!',
          'Dipende da quanto è grande e da come la vuoi decorare — niente listini rigidi o sorprese. Mandale la tua composizione su WhatsApp così ti dice tutto con chiarezza.',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = defaultWa;
      suggestContactForm = true;
      break;
    }

    case 'timing': {
      text = pickVariant(
        [
          'Di solito conviene prenotare almeno 7–10 giorni prima, soprattutto per il weekend! Se la festa è vicinissima, scrivile comunque su WhatsApp: a volte riesce a trovare uno spazio.',
          'Per lavorare con la giusta calma (e garantire la disponibilità per quella data) l’ideale è avvisare 1–2 settimane prima. Per richieste last-minute meglio un messaggio diretto su WhatsApp!',
          'Più anticipo c’è, più è facile studiare colori e decorazioni su misura. Se hai fretta mandale subito la data su WhatsApp così ti risponde appena esce dal forno.',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = defaultWa;
      break;
    }

    case 'portions': {
      text = pickVariant(
        [
          'Martina realizza torte sia per piccole feste di famiglia che per eventi più grandi (anche a più piani!). Indica pure per quante persone è nel Menù o su WhatsApp e ti consiglia lei diametro e peso giusti.',
          'Nessun problema con le porzioni: di solito si ragiona sul numero di ospiti reali (con fette generose!) e poi si decide se fare un piano alto o due piani.',
          'Scrivile quante persone sarete alla festa: ti suggerisce la dimensione ideale per non restare senza bis e senza sprecare nulla!',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = defaultWa;
      break;
    }

    case 'allergies': {
      text = pickVariant(
        [
          'Essendo una Impresa Alimentare Domestica (IAD), è sempre meglio verificare direttamente con Martina su WhatsApp il tipo di allergia o intolleranza, eventuali contaminazioni e le alternative possibili in sicurezza.',
          'Su allergie e intolleranze Martina preferisce essere trasparentissima: raccontale esattamente di cosa si tratta su WhatsApp, così ti dice subito cosa può preparare in totale tranquillità.',
          'Per esigenze particolari (glutine, lattosio, frutta secca o altro) scrivile direttamente così valuta il caso nel dettaglio rispetto al suo laboratorio domestico.',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText =
        'Ciao Martina! Vorrei chiederti informazioni per una torta con esigenze alimentari particolari / allergie.';
      break;
    }

    case 'decorations': {
      text = pickVariant(
        [
          'Compleanni, battesimi, lauree o semplicemente una cena speciale: ogni torta nasce intorno ai tuoi colori, fiori o tema! Se hai una foto di ispirazione, mandagliela su WhatsApp.',
          'Puoi aggiungere la dedica, i colori della festa o l’idea che hai in testa già nel campo note del Menù. Così Martina parte subito con una proposta su misura!',
          'Dalle decorazioni semplici ed eleganti con fiori freschi ai temi personalizzati per feste ed eventi: racconta tutto a Martina su WhatsApp, ti aiuterà a mettere a fuoco lo stile perfetto.',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = defaultWa;
      break;
    }

    case 'logistics': {
      text = pickVariant(
        [
          'Il laboratorio si trova a Campogalliano (MO), in Via Ori 14. Orario di ritiro, modalità di pagamento ed eventuale acconto si concordano sempre con comodità direttamente con Martina su WhatsApp!',
          'Siamo a Campogalliano (MO), comodi da Modena e dintorni. Il ritiro si fissa insieme in base all’orario della festa — per qualsiasi dettaglio su consegna o pagamenti basta un messaggio.',
          'Puoi ritirare direttamente a Campogalliano (MO) previo accordo sull’orario. Se hai bisogno di sapere come bloccare la data con un acconto o come pagare, scrivile su WhatsApp.',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = defaultWa;
      break;
    }

    case 'about_iad': {
      text = pickVariant(
        [
          'Una IAD è una Impresa Alimentare Domestica riconosciuta: Martina ha aperto MC Cake Design Lab l’11 febbraio 2022 e prepara tutto a mano, su ordinazione, nel suo laboratorio di casa a Campogalliano.',
          'MC Cake Design Lab è il laboratorio artigianale di casa (IAD) di Martina Compagnoni: poche torte alla volta, fatte freschissime apposta per la tua festa.',
          'Significa che ogni torta è davvero artigianale, senza produzioni industriali: nasce nel laboratorio domestico certificato di Martina a Campogalliano (MO).',
        ],
        intent,
        historyCounters
      );
      break;
    }

    case 'instagram': {
      text = pickVariant(
        [
          'Su Instagram @mc_cakedesignlab trovi tante foto delle ultime creazioni! Se vedi una torta che ti fa battere il cuore, manda uno screenshot a Martina su WhatsApp.',
          'Dai pure un’occhiata al profilo @mc_cakedesignlab per prendere ispirazione su colori e decorazioni. Poi torniamo qui o su WhatsApp per personalizzarla!',
        ],
        intent,
        historyCounters
      );
      break;
    }

    case 'fallback':
    default: {
      text = pickVariant(
        [
          'Ottima domanda, ma per darti una risposta precisa preferisco passarti subito a Martina! Puoi girarle direttamente questa richiesta su WhatsApp o lasciarmi nome ed email.',
          'Su questo non voglio dirti una cosa inesatta! Mandiamo la domanda direttamente a Martina su WhatsApp — oppure lasciami i tuoi riferimenti e ti ricontatta lei.',
          'Mi cogli un po’ impreparata su questo dettaglio specifico, ma Martina saprà aiutarti subito. Vuoi scriverglielo su WhatsApp con il testo già pronto?',
          'Per non farti aspettare con una risposta generica, il modo più veloce è chiedere direttamente a Martina: clicca qui sotto per aprire WhatsApp con il tuo messaggio già copiato!',
        ],
        intent,
        historyCounters
      );
      includeWhatsAppButton = true;
      whatsappText = hasCake
        ? `${buildWhatsAppMessage(selection)}\n\nDomanda: ${rawInput.trim()}`
        : `Ciao Martina! ${rawInput.trim()}`;
      suggestContactForm = true;
      break;
    }
  }

  return {
    intent,
    text,
    includeWhatsAppButton,
    whatsappText,
    suggestContactForm,
    typingMs: getTypingDelay(text),
  };
}

export function getContextualQuickPrompts(
  selection: CakeSelection,
  lastIntent: ChatIntent | null,
  messageCount: number
): string[] {
  const hasCake = Boolean(selection.baseId || selection.fillingId);

  if (lastIntent === 'greeting' || lastIntent === 'smalltalk') {
    return [
      'Consigliami un abbinamento',
      'Prezzi e tempistiche',
      ...(hasCake ? ['Com’è la mia torta?'] : []),
    ];
  }

  if (lastIntent === 'cake_opinion') {
    return ['Prezzi e tempistiche', 'Dove si ritira?', 'Allergie e intolleranze'];
  }

  if (lastIntent === 'pricing' || lastIntent === 'timing') {
    return [
      'Per quante persone?',
      'Dove si ritira?',
      ...(hasCake ? ['Com’è la mia torta?'] : ['Consigliami un abbinamento']),
    ];
  }

  if (messageCount <= 1) {
    return [
      'Come funziona?',
      'Prezzi e tempistiche',
      ...(hasCake ? ['Com’è la mia torta?'] : ['Consigliami un abbinamento']),
    ];
  }

  return [
    ...(hasCake ? ['Com’è la mia torta?'] : ['Consigliami un abbinamento']),
    'Prezzi e tempistiche',
    'Allergie e intolleranze',
  ];
}
