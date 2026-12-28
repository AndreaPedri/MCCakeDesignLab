import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  formatCakeSummary,
  getBakeryChatReply,
  toggleTopperSelection,
} from './cakeLogic';
import { DEFAULT_CAKE_SELECTION, EMPTY_CAKE_SELECTION } from '../data/bakeryData';

test('formatCakeSummary formats default selection cleanly', () => {
  assert.equal(
    formatCakeSummary(DEFAULT_CAKE_SELECTION),
    'Vaniglia · Chantilly · Coulis lamponi'
  );
});

test('formatCakeSummary formats ganache and topper sub-options', () => {
  const summary = formatCakeSummary({
    baseId: 'red-velvet',
    fillingId: 'ganache',
    fillingSubId: 'fondente',
    toppers: [
      { id: 'coulis', subId: 'passion-fruit' },
      { id: 'praline', subId: 'bianche' },
      { id: 'granella', subId: 'pistacchi' },
    ],
  });
  assert.equal(
    summary,
    'Red velvet · Ganache fondente · Coulis passion fruit · Praline bianche · Granella pistacchi'
  );
});

test('formatCakeSummary returns empty string when empty', () => {
  assert.equal(formatCakeSummary(EMPTY_CAKE_SELECTION), '');
});

test('toggleTopperSelection enforces max 3 toppers and allows sub-option switch', () => {
  let toppers = toggleTopperSelection([], 'coulis', 'fragola');
  assert.equal(toppers.length, 1);
  assert.equal(toppers[0].subId, 'fragola');

  // Switch sub-option in place
  toppers = toggleTopperSelection(toppers, 'coulis', 'lamponi');
  assert.equal(toppers.length, 1);
  assert.equal(toppers[0].subId, 'lamponi');

  // Fill up to 3
  toppers = toggleTopperSelection(toppers, 'frutta-fresca');
  toppers = toggleTopperSelection(toppers, 'caramello-salato');
  assert.equal(toppers.length, 3);

  // 4th is blocked
  const blocked = toggleTopperSelection(toppers, 'nutella');
  assert.equal(blocked.length, 3);
  assert.equal(blocked.some((t) => t.id === 'nutella'), false);

  // Toggle existing removes it
  const removed = toggleTopperSelection(blocked, 'frutta-fresca');
  assert.equal(removed.length, 2);
});

test('buildWhatsAppUrl encodes natural Italian cake details and optional fields', () => {
  const msg = buildWhatsAppMessage(
    {
      baseId: 'red-velvet',
      fillingId: 'ganache',
      fillingSubId: 'fondente',
      toppers: [{ id: 'granella', subId: 'pistacchi' }],
    },
    { date: '2026-05-16', guests: '20', notes: 'Torta rosa pastello con dedica Buon compleanno Anna' }
  );
  assert.match(msg, /Ciao Martina! Vorrei un preventivo per una torta con:/);
  assert.match(msg, /Red velvet/);
  assert.match(msg, /Ganache al cioccolato fondente/);
  assert.match(msg, /Granella di pistacchi/);
  assert.match(msg, /2026-05-16/);
  assert.match(msg, /20/);
  assert.match(msg, /Buon compleanno Anna/);

  const url = buildWhatsAppUrl(DEFAULT_CAKE_SELECTION);
  assert.ok(url.startsWith('https://wa.me/393667327228?text='));
  assert.ok(decodeURIComponent(url).includes('Sponge cake alla vaniglia'));
});

test('getBakeryChatReply answers naturally without inventing fixed prices', () => {
  const pricing = getBakeryChatReply('Prezzi e tempistiche', DEFAULT_CAKE_SELECTION);
  assert.match(pricing.text, /dipende dalla grandezza/i);
  assert.doesNotMatch(pricing.text, /€\s*\d+/);
  assert.equal(pricing.includeWhatsAppButton, true);

  const cakeSummary = getBakeryChatReply('Scrivimi con la mia torta', DEFAULT_CAKE_SELECTION);
  assert.match(cakeSummary.text, /Vaniglia · Chantilly · Coulis lamponi/);
});
