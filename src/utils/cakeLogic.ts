import {
  BAKERY_CONTACT,
  CAKE_BASES,
  CAKE_FILLINGS,
  CAKE_TOPPERS,
  MAX_TOPPERS,
  type CakeOrderDetails,
  type CakeSelection,
} from '../data/bakeryData';

export function resolveBase(baseId: string | null) {
  if (!baseId) return null;
  return CAKE_BASES.find((b) => b.id === baseId) ?? null;
}

export function resolveFilling(fillingId: string | null, fillingSubId: string | null) {
  if (!fillingId) return { filling: null, sub: null };
  const filling = CAKE_FILLINGS.find((f) => f.id === fillingId) ?? null;
  if (!filling) return { filling: null, sub: null };
  const sub =
    filling.subOptions && filling.subOptions.length > 0
      ? filling.subOptions.find((s) => s.id === fillingSubId) ?? filling.subOptions[0]
      : null;
  return { filling, sub };
}

export function resolveToppers(toppers: CakeSelection['toppers']) {
  return toppers
    .map((entry) => {
      const topper = CAKE_TOPPERS.find((t) => t.id === entry.id);
      if (!topper) return null;
      const sub =
        topper.subOptions && topper.subOptions.length > 0
          ? topper.subOptions.find((s) => s.id === entry.subId) ?? topper.subOptions[0]
          : null;
      return { topper, sub };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
}

export function toggleTopperSelection(
  current: CakeSelection['toppers'],
  topperId: string,
  subId: string | null = null
): CakeSelection['toppers'] {
  const existingIdx = current.findIndex((item) => item.id === topperId);
  if (existingIdx !== -1) {
    // If clicking the same topper with no explicit new subId, remove it.
    if (subId === null || current[existingIdx].subId === subId) {
      return current.filter((item) => item.id !== topperId);
    }
    // Otherwise update its sub-option in place without exceeding the cap.
    return current.map((item) =>
      item.id === topperId ? { id: topperId, subId } : item
    );
  }

  if (current.length >= MAX_TOPPERS) {
    return current;
  }

  const def = CAKE_TOPPERS.find((t) => t.id === topperId);
  const resolvedSub =
    subId ?? (def?.subOptions && def.subOptions.length > 0 ? def.subOptions[0].id : null);
  return [...current, { id: topperId, subId: resolvedSub }];
}

export function formatCakeSummary(selection: CakeSelection): string {
  const base = resolveBase(selection.baseId);
  const { filling, sub: fillingSub } = resolveFilling(
    selection.fillingId,
    selection.fillingSubId
  );
  const resolvedToppers = resolveToppers(selection.toppers);

  const parts: string[] = [];
  if (base) parts.push(base.shortName);
  if (filling) {
    parts.push(
      fillingSub ? `${filling.shortName} ${fillingSub.shortLabel.toLowerCase()}` : filling.shortName
    );
  }
  for (const item of resolvedToppers) {
    if (item.sub) {
      parts.push(
        item.topper.id === 'coulis'
          ? `Coulis ${item.sub.shortLabel.toLowerCase()}`
          : item.topper.id === 'praline'
          ? `Praline ${item.sub.shortLabel.toLowerCase()}`
          : `Granella ${item.sub.shortLabel.toLowerCase()}`
      );
    } else {
      parts.push(item.topper.shortName);
    }
  }

  return parts.join(' · ');
}

export function buildWhatsAppMessage(
  selection: CakeSelection,
  details?: Partial<CakeOrderDetails>
): string {
  const base = resolveBase(selection.baseId);
  const { filling, sub: fillingSub } = resolveFilling(
    selection.fillingId,
    selection.fillingSubId
  );
  const resolvedToppers = resolveToppers(selection.toppers);

  const lines: string[] = [];
  if (!base && !filling && resolvedToppers.length === 0) {
    lines.push('Ciao Martina! Vorrei un preventivo per una torta artigianale su misura.');
  } else {
    lines.push('Ciao Martina! Vorrei un preventivo per una torta con:');
    if (base) lines.push(`- Base: ${base.name}`);
    if (filling) {
      lines.push(`- Farcitura: ${fillingSub ? fillingSub.label : filling.name}`);
    }
    if (resolvedToppers.length > 0) {
      const topperLabels = resolvedToppers.map((item) =>
        item.sub ? item.sub.label : item.topper.name
      );
      lines.push(`- Topper: ${topperLabels.join(', ')}`);
    }
  }

  const extraLines: string[] = [];
  if (details?.date?.trim()) {
    extraLines.push(`Data della festa: ${details.date.trim()}`);
  }
  if (details?.guests?.trim()) {
    extraLines.push(`Numero di persone: ${details.guests.trim()}`);
  }
  if (details?.notes?.trim()) {
    extraLines.push(`Colori, tema o dedica: ${details.notes.trim()}`);
  }

  if (extraLines.length > 0) {
    lines.push('');
    lines.push(...extraLines);
  }

  lines.push('');
  lines.push('Grazie mille!');
  return lines.join('\n');
}

export function buildWhatsAppUrl(
  selection: CakeSelection,
  details?: Partial<CakeOrderDetails>,
  customMessage?: string
): string {
  const text = customMessage ?? buildWhatsAppMessage(selection, details);
  return `https://wa.me/${BAKERY_CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export interface ChatReplyPayload {
  text: string;
  includeWhatsAppButton?: boolean;
  whatsappText?: string;
  suggestContactForm?: boolean;
}

export function getBakeryChatReply(
  input: string,
  selection: CakeSelection
): ChatReplyPayload {
  const q = input.trim().toLowerCase();
  const hasCake = Boolean(selection.baseId || selection.fillingId);
  const summary = formatCakeSummary(selection);

  if (
    q.includes('come funziona') ||
    q.includes('ordin') ||
    q.includes('prenot') ||
    q.includes('funziona')
  ) {
    return {
      text: 'È semplicissimo! Scegli i gusti che ti piacciono qui nel menù, aggiungimi la data e per quante persone è, poi mandami il messaggio su WhatsApp. Ci sentiamo per confermare disponibilità, decorazioni e ritiro qui a Campogalliano.',
      includeWhatsAppButton: true,
      whatsappText: hasCake
        ? buildWhatsAppMessage(selection)
        : 'Ciao Martina! Vorrei chiederti informazioni per ordinare una torta.',
    };
  }

  if (
    q.includes('prezz') ||
    q.includes('cost') ||
    q.includes('quanto') ||
    q.includes('preventiv') ||
    q.includes('temp') ||
    q.includes('anticipo') ||
    q.includes('giorni')
  ) {
    return {
      text: 'Ogni torta è fatta su misura, quindi il prezzo dipende dalla grandezza e dal tipo di decorazione che immagini. Di solito consiglio di scrivermi almeno 7-10 giorni prima della festa, così riesco ad organizzarmi al meglio!',
      includeWhatsAppButton: true,
      whatsappText: hasCake
        ? buildWhatsAppMessage(selection)
        : 'Ciao Martina! Vorrei sapere disponibilità e preventivo indicativo per una torta.',
      suggestContactForm: true,
    };
  }

  if (
    q.includes('mia torta') ||
    q.includes('scrivimi') ||
    q.includes('gust') ||
    q.includes('riepilog')
  ) {
    if (hasCake) {
      return {
        text: `Ottima scelta! La tua combinazione è ${summary}. Vuoi mandarmela direttamente su WhatsApp così ti confermo i gusti di stagione e ti preparo il preventivo?`,
        includeWhatsAppButton: true,
        whatsappText: buildWhatsAppMessage(selection),
      };
    }
    return {
      text: 'Puoi divertirti a comporre la tua torta qui nella sezione Menù: quando ti piace l’abbinamento, te lo mando già scritto pronto su WhatsApp!',
    };
  }

  if (
    q.includes('allerg') ||
    q.includes('intolleran') ||
    q.includes('glutine') ||
    q.includes('lattos')
  ) {
    return {
      text: 'Scrivimi pure di che intolleranza o allergia si tratta: valuto caso per caso in base al mio laboratorio domestico (IAD) per dirti con tutta sincerità cosa posso preparare in sicurezza.',
      includeWhatsAppButton: true,
      whatsappText: 'Ciao Martina! Vorrei chiederti informazioni per una torta con esigenze alimentari particolari.',
    };
  }

  if (
    q.includes('dove') ||
    q.includes('indirizz') ||
    q.includes('ritir') ||
    q.includes('campogalliano')
  ) {
    return {
      text: 'Mi trovi a Campogalliano (MO), in Via Ori 14. Concordiamo sempre insieme l’orario di ritiro più comodo per te il giorno della festa!',
      includeWhatsAppButton: true,
      whatsappText: hasCake
        ? buildWhatsAppMessage(selection)
        : 'Ciao Martina! Vorrei informazioni sul ritiro a Campogalliano.',
    };
  }

  if (
    q.includes('instagram') ||
    q.includes('foto') ||
    q.includes('esempi') ||
    q.includes('social')
  ) {
    return {
      text: 'Puoi sbirciare tutte le mie ultime torte su Instagram @mc_cakedesignlab! Se vedi qualcosa che ti ispira, mandami uno screenshot su WhatsApp.',
      includeWhatsAppButton: true,
      whatsappText: 'Ciao Martina! Ho visto i tuoi lavori su Instagram e vorrei un consiglio per una torta.',
    };
  }

  return {
    text: hasCake
      ? `Che bello sentirlo! Per poterti rispondere con cura (senza farti aspettare), scrivimi pure su WhatsApp con la tua torta (${summary}) oppure lasciami il tuo contatto qui sotto.`
      : 'Grazie per avermi scritto! Appena esco dal forno leggo tutto: per una risposta più rapida puoi scrivermi su WhatsApp, oppure lasciarmi nome ed email qui sotto così ti ricontatto io.',
    includeWhatsAppButton: true,
    whatsappText: hasCake
      ? buildWhatsAppMessage(selection)
      : `Ciao Martina! ${input.trim()}`,
    suggestContactForm: true,
  };
}
