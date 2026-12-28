import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectChatIntent,
  getContextualQuickPrompts,
  getSmartChatReply,
  getTypingDelay,
  normalizeText,
} from './chatEngine';
import { DEFAULT_CAKE_SELECTION, EMPTY_CAKE_SELECTION } from '../data/bakeryData';

test('normalizeText strips accents, case, and punctuation cleanly', () => {
  assert.equal(normalizeText('Però, quanto costa la caffè?'), 'pero quanto costa la caffe');
  assert.equal(normalizeText('  Com’è la mia torta?! '), 'com e la mia torta');
});

test('detectChatIntent maps natural Italian questions accurately', () => {
  assert.equal(detectChatIntent('Buongiorno!'), 'greeting');
  assert.equal(detectChatIntent('Sei un robot o Martina?'), 'smalltalk');
  assert.equal(detectChatIntent('Grazie mille, perfetto!'), 'thanks');
  assert.equal(detectChatIntent('Secondo te sta bene?'), 'cake_opinion');
  assert.equal(detectChatIntent('C’è glutine o lattosio?'), 'allergies');
  assert.equal(detectChatIntent('Quanto prima devo ordinare?'), 'timing');
  assert.equal(detectChatIntent('Quanto costa più o meno?'), 'pricing');
  assert.equal(detectChatIntent('Per 25 persone che misura serve?'), 'portions');
  assert.equal(detectChatIntent('Fate torte per battesimo con fiori?'), 'decorations');
  assert.equal(detectChatIntent('Dove si ritira a Campogalliano?'), 'logistics');
  assert.equal(detectChatIntent('Cos’è una IAD?'), 'about_iad');
});

test('getSmartChatReply rotates variants so replies never repeat consecutively', () => {
  const counters = {};
  const first = getSmartChatReply('Ciao', DEFAULT_CAKE_SELECTION, counters);
  const second = getSmartChatReply('Ciao', DEFAULT_CAKE_SELECTION, counters);
  assert.notEqual(first.text, second.text);
  assert.ok(first.typingMs >= 450 && first.typingMs <= 1100);
});

test('getSmartChatReply gives real patisserie pairing comments for live cake state', () => {
  const redVelvetReply = getSmartChatReply('Com’è la mia torta?', {
    baseId: 'red-velvet',
    fillingId: 'mascarpone',
    fillingSubId: null,
    toppers: [],
  });
  assert.match(redVelvetReply.text, /classico/i);
  assert.equal(redVelvetReply.includeWhatsAppButton, true);

  const pistachioBerryReply = getSmartChatReply('Ti piace questo abbinamento?', {
    baseId: 'vaniglia',
    fillingId: 'pistacchio',
    fillingSubId: null,
    toppers: [{ id: 'coulis', subId: 'lamponi' }],
  });
  assert.match(pistachioBerryReply.text, /pistacchio/i);
  assert.match(pistachioBerryReply.text, /frutti rossi/i);

  const missingBaseReply = getSmartChatReply('Com’è la mia torta?', {
    baseId: null,
    fillingId: 'chantilly',
    fillingSubId: null,
    toppers: [],
  });
  assert.match(missingBaseReply.text, /base/i);
});

test('getSmartChatReply fallback passes exact user question to WhatsApp', () => {
  const reply = getSmartChatReply('Fate biscotti a forma di unicorno viola?', EMPTY_CAKE_SELECTION);
  assert.equal(reply.intent, 'fallback');
  assert.equal(reply.includeWhatsAppButton, true);
  assert.equal(reply.suggestContactForm, true);
  assert.ok(reply.whatsappText?.includes('unicorno viola'));
});

test('getTypingDelay stays inside realistic 450-1100ms range', () => {
  assert.equal(getTypingDelay('ok'), 458);
  assert.equal(getTypingDelay('a'.repeat(500)), 1100);
});

test('getContextualQuickPrompts adapts based on cake state and intent', () => {
  const withCake = getContextualQuickPrompts(DEFAULT_CAKE_SELECTION, 'greeting', 2);
  assert.ok(withCake.includes('Com’è la mia torta?'));

  const empty = getContextualQuickPrompts(EMPTY_CAKE_SELECTION, null, 1);
  assert.ok(empty.includes('Consigliami un abbinamento'));
});
