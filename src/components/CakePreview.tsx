import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import type { CakeSelection } from '../data/bakeryData';
import {
  formatCakeSummary,
  resolveBase,
  resolveFilling,
  resolveToppers,
} from '../utils/cakeLogic';

interface CakePreviewProps {
  selection: CakeSelection;
  compact?: boolean;
}

const EASE_CAKE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Mathematical vertical layout inside viewBox="0 0 420 340"
const SPONGE_DISKS = [
  { key: 'bot', topY: 214, shift: 0 },
  { key: 'mid', topY: 168, shift: 3 },
  { key: 'top', topY: 122, shift: -2 },
] as const;

const FILLING_BANDS = [
  { key: 'low', topY: 200, shift: 2 },
  { key: 'high', topY: 154, shift: -3 },
] as const;

// Deterministic static coordinates (zero Math.random)
const SPONGE_PORES = [
  { cx: 109, cy: 11, rx: 2.0, ry: 1.3 },
  { cx: 126, cy: 22, rx: 1.6, ry: 1.1 },
  { cx: 145, cy: 10, rx: 2.3, ry: 1.4 },
  { cx: 165, cy: 25, rx: 1.9, ry: 1.2 },
  { cx: 187, cy: 13, rx: 2.5, ry: 1.5 },
  { cx: 208, cy: 23, rx: 1.6, ry: 1.1 },
  { cx: 229, cy: 11, rx: 2.1, ry: 1.4 },
  { cx: 251, cy: 20, rx: 2.4, ry: 1.4 },
  { cx: 274, cy: 14, rx: 1.8, ry: 1.2 },
  { cx: 295, cy: 24, rx: 2.0, ry: 1.3 },
  { cx: 118, cy: 28, rx: 1.7, ry: 1.1 },
  { cx: 154, cy: 19, rx: 1.3, ry: 0.9 },
  { cx: 176, cy: 29, rx: 2.1, ry: 1.2 },
  { cx: 218, cy: 16, rx: 1.4, ry: 1.0 },
  { cx: 240, cy: 28, rx: 1.8, ry: 1.2 },
  { cx: 263, cy: 11, rx: 1.4, ry: 1.0 },
  { cx: 285, cy: 19, rx: 2.2, ry: 1.2 },
  { cx: 136, cy: 26, rx: 1.2, ry: 0.9 },
  { cx: 198, cy: 8, rx: 1.6, ry: 0.9 },
  { cx: 308, cy: 13, rx: 1.4, ry: 1.0 },
];

const VANILLA_SPECKS = [
  { x: 116, y: 16 },
  { x: 142, y: 24 },
  { x: 174, y: 15 },
  { x: 204, y: 26 },
  { x: 236, y: 14 },
  { x: 266, y: 24 },
  { x: 291, y: 17 },
  { x: 158, y: 11 },
  { x: 222, y: 22 },
  { x: 254, y: 28 },
];

const LEMON_ZEST = [
  { x: 114, y: 17, r: 16 },
  { x: 139, y: 25, r: -26 },
  { x: 170, y: 12, r: 40 },
  { x: 196, y: 27, r: -14 },
  { x: 226, y: 14, r: 28 },
  { x: 252, y: 26, r: -34 },
  { x: 278, y: 18, r: 18 },
  { x: 301, y: 12, r: -22 },
  { x: 128, y: 14, r: 50 },
  { x: 212, y: 23, r: -46 },
];

const CREAM_SPECKS = [
  { x: 114, y: 10 },
  { x: 134, y: 14 },
  { x: 156, y: 9 },
  { x: 178, y: 13 },
  { x: 198, y: 8 },
  { x: 218, y: 15 },
  { x: 240, y: 10 },
  { x: 262, y: 14 },
  { x: 284, y: 9 },
  { x: 304, y: 13 },
  { x: 146, y: 12 },
  { x: 208, y: 12 },
  { x: 252, y: 16 },
  { x: 292, y: 15 },
];

const PIPED_TUFTS = [
  { cx: 114, cy: 126, r: 9.2 },
  { cx: 136, cy: 119, r: 9.8 },
  { cx: 162, cy: 114, r: 10.2 },
  { cx: 190, cy: 112, r: 10.4 },
  { cx: 218, cy: 112, r: 10.4 },
  { cx: 246, cy: 114, r: 10.2 },
  { cx: 272, cy: 118, r: 9.8 },
  { cx: 296, cy: 123, r: 9.4 },
  { cx: 309, cy: 128, r: 8.8 },
];

const DRIP_TONGUES = [
  { cx: 107, w: 13, len: 34 },
  { cx: 137, w: 14, len: 47 },
  { cx: 176, w: 16, len: 70 },
  { cx: 214, w: 13, len: 39 },
  { cx: 252, w: 15, len: 60 },
  { cx: 286, w: 14, len: 43 },
  { cx: 311, w: 12, len: 30 },
] as const;

const ZIGZAG_DRIZZLE_PATH =
  'M114 123 C128 112, 138 134, 154 118 C168 106, 178 136, 194 119 C210 105, 220 135, 236 118 C252 106, 262 136, 278 119 C292 109, 300 128, 308 122';

const PASSION_SEEDS = [
  { x: 136, y: 120, r: 22 },
  { x: 164, y: 114, r: -16 },
  { x: 194, y: 123, r: 34 },
  { x: 224, y: 113, r: -28 },
  { x: 254, y: 121, r: 12 },
  { x: 282, y: 116, r: -20 },
  { x: 150, y: 128, r: -30 },
  { x: 208, y: 131, r: 18 },
  { x: 268, y: 128, r: -10 },
  { x: 176, y: 164, r: -14 },
  { x: 252, y: 162, r: 16 },
];

const MALDON_FLAKES = [
  { x: 140, y: 118, rot: 16, s: 1.0 },
  { x: 172, y: 112, rot: -22, s: 0.85 },
  { x: 202, y: 122, rot: 30, s: 1.08 },
  { x: 234, y: 113, rot: -14, s: 0.9 },
  { x: 264, y: 120, rot: 22, s: 1.0 },
  { x: 288, y: 116, rot: -28, s: 0.82 },
  { x: 176, y: 158, rot: 12, s: 0.8 },
  { x: 252, y: 154, rot: -18, s: 0.84 },
];

const JAM_BITS = [
  { x: 136, y: 122, r: 3.1 },
  { x: 166, y: 116, r: 2.6 },
  { x: 196, y: 125, r: 3.3 },
  { x: 226, y: 118, r: 2.8 },
  { x: 258, y: 124, r: 3.0 },
  { x: 284, y: 119, r: 2.4 },
];

const CHOCO_DROPS = [
  { x: 128, y: 120, s: 0.9, r: -12 },
  { x: 152, y: 113, s: 0.85, r: 10 },
  { x: 176, y: 124, s: 0.98, r: -6 },
  { x: 200, y: 111, s: 0.88, r: 14 },
  { x: 224, y: 122, s: 1.0, r: -10 },
  { x: 248, y: 113, s: 0.86, r: 8 },
  { x: 272, y: 122, s: 0.92, r: 18 },
  { x: 292, y: 117, s: 0.82, r: -16 },
  { x: 164, y: 129, s: 0.88, r: 6 },
  { x: 212, y: 129, s: 0.94, r: -8 },
  { x: 256, y: 129, s: 0.84, r: 12 },
];

const PRALINE_COORDS = [
  { x: 124, y: 123, r: 6.1 },
  { x: 143, y: 115, r: 5.8 },
  { x: 166, y: 111, r: 6.4 },
  { x: 192, y: 109, r: 6.5 },
  { x: 218, y: 109, r: 6.5 },
  { x: 244, y: 111, r: 6.3 },
  { x: 268, y: 115, r: 5.9 },
  { x: 290, y: 122, r: 6.0 },
  { x: 158, y: 126, r: 5.7 },
  { x: 206, y: 128, r: 6.2 },
  { x: 252, y: 126, r: 5.8 },
];

const GRANELLA_SHARDS = [
  { x: 118, y: 122, w: 5.6, h: 3.6, rot: 14 },
  { x: 132, y: 115, w: 4.8, h: 3.4, rot: -22 },
  { x: 146, y: 125, w: 6.2, h: 4.0, rot: 34 },
  { x: 160, y: 112, w: 4.8, h: 3.2, rot: -10 },
  { x: 174, y: 119, w: 6.0, h: 3.8, rot: 20 },
  { x: 188, y: 128, w: 5.0, h: 3.4, rot: -38 },
  { x: 200, y: 114, w: 5.8, h: 3.6, rot: 16 },
  { x: 214, y: 124, w: 6.2, h: 4.0, rot: -18 },
  { x: 228, y: 112, w: 5.2, h: 3.4, rot: 28 },
  { x: 242, y: 121, w: 6.0, h: 3.8, rot: -28 },
  { x: 256, y: 128, w: 4.8, h: 3.2, rot: 8 },
  { x: 270, y: 113, w: 5.6, h: 3.6, rot: -14 },
  { x: 284, y: 123, w: 6.2, h: 4.0, rot: 30 },
  { x: 298, y: 117, w: 4.8, h: 3.4, rot: -26 },
  { x: 138, y: 121, w: 4.4, h: 2.8, rot: 42 },
  { x: 166, y: 129, w: 5.2, h: 3.4, rot: -8 },
  { x: 206, y: 130, w: 5.6, h: 3.6, rot: 22 },
  { x: 248, y: 114, w: 4.6, h: 3.0, rot: -16 },
  { x: 276, y: 129, w: 4.4, h: 3.0, rot: 36 },
  { x: 182, y: 116, w: 4.2, h: 2.8, rot: -20 },
  { x: 234, y: 127, w: 5.0, h: 3.2, rot: 24 },
];

export function CakePreview({ selection, compact = false }: CakePreviewProps) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;

  const base = resolveBase(selection.baseId);
  const { filling, sub: fillingSub } = resolveFilling(
    selection.fillingId,
    selection.fillingSubId
  );
  const toppers = resolveToppers(selection.toppers);
  const summary = formatCakeSummary(selection);

  const hasAny = Boolean(base || filling || toppers.length > 0);
  const hasTuftedCrown = filling?.id === 'chantilly' || filling?.id === 'mascarpone';
  const hasGlossyCrown = filling?.id === 'ganache' || filling?.id === 'lemon-curd';

  const fLight = fillingSub?.secondaryColor ?? filling?.creamLight ?? '#FFFFFF';
  const fMain = fillingSub?.color ?? filling?.creamMain ?? '#FAF3E7';
  const fDark = fillingSub?.accentColor ?? filling?.creamDark ?? '#E6D8C3';

  const jamToppers = toppers.filter((t) => t.topper.kind === 'jam');
  const dripToppers = toppers.filter((t) => t.topper.kind === 'drip');
  const solidToppers = toppers.filter(
    (t) => t.topper.kind !== 'drip' && t.topper.kind !== 'jam'
  );

  const fillingKey = filling ? `${filling.id}-${fillingSub?.id ?? 'default'}` : 'none';
  const baseDur = prefersReduced ? 0.12 : 0.26;
  const topperEnter = prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 };
  const topperExit = { opacity: 0, transition: { duration: prefersReduced ? 0.1 : 0.2, ease: EASE_CAKE } };

  return (
    <div
      className={`flex flex-col items-center justify-center w-full ${
        compact ? 'py-1 px-1' : 'py-2 px-1'
      }`}
      data-testid="cake-preview"
    >
      <div
        className={`relative w-full mx-auto ${
          compact ? 'max-w-[188px] sm:max-w-[216px]' : 'max-w-[390px]'
        }`}
      >
        <svg
          viewBox="0 0 420 340"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            summary
              ? `Anteprima torta personalizzata: ${summary}`
              : 'Alzatina bianca vuota in attesa della tua torta'
          }
        >
          <defs>
            {/* Static fine crumb grain pattern */}
            <pattern
              id={id('crumbPattern')}
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="3" cy="5" r="0.85" fill="#3B2314" fillOpacity="0.14" />
              <circle cx="11" cy="3" r="0.65" fill="#FFFFFF" fillOpacity="0.18" />
              <circle cx="17" cy="9" r="0.95" fill="#3B2314" fillOpacity="0.11" />
              <circle cx="7" cy="14" r="0.75" fill="#3B2314" fillOpacity="0.13" />
              <circle cx="15" cy="16" r="1.0" fill="#FFFFFF" fillOpacity="0.15" />
              <circle cx="19" cy="18" r="0.7" fill="#3B2314" fillOpacity="0.12" />
            </pattern>

            {/* Matte ceramic cake stand shading */}
            <linearGradient id={id('standTop')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F2EBE3" />
              <stop offset="28%" stopColor="#FFFCF9" />
              <stop offset="72%" stopColor="#EFE5DB" />
              <stop offset="100%" stopColor="#D9CCC0" />
            </linearGradient>

            <linearGradient id={id('standLip')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DED1C5" />
              <stop offset="34%" stopColor="#FAF5EF" />
              <stop offset="76%" stopColor="#CEC0B3" />
              <stop offset="100%" stopColor="#B8A99B" />
            </linearGradient>

            <linearGradient id={id('standFoot')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D4C5B9" />
              <stop offset="28%" stopColor="#FAF5EF" />
              <stop offset="56%" stopColor="#E9DFD5" />
              <stop offset="86%" stopColor="#C9BAAE" />
              <stop offset="100%" stopColor="#B7A89B" />
            </linearGradient>

            <radialGradient id={id('tableShadow')} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4B3531" stopOpacity="0.2" />
              <stop offset="60%" stopColor="#4B3531" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#4B3531" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={id('cakeShadow')} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4B3531" stopOpacity="0.32" />
              <stop offset="72%" stopColor="#4B3531" stopOpacity="0.11" />
              <stop offset="100%" stopColor="#4B3531" stopOpacity="0" />
            </radialGradient>

            {/* Cylindrical sponge shading */}
            {base && (
              <>
                <linearGradient id={id('spongeSide')} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={base.spongeDark} />
                  <stop offset="16%" stopColor={base.spongeMain} />
                  <stop offset="40%" stopColor={base.spongeTop} />
                  <stop offset="76%" stopColor={base.spongeMain} />
                  <stop offset="100%" stopColor={base.spongeDark} />
                </linearGradient>
                <linearGradient id={id('spongeTop')} x1="15%" y1="0%" x2="88%" y2="100%">
                  <stop offset="0%" stopColor={base.crumbHighlight} stopOpacity="0.96" />
                  <stop offset="50%" stopColor={base.spongeTop} />
                  <stop offset="100%" stopColor={base.spongeDark} />
                </linearGradient>
              </>
            )}

            {/* Creamy filling gradients */}
            {filling && (
              <>
                <linearGradient id={id('creamSide')} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={fDark} />
                  <stop offset="22%" stopColor={fLight} />
                  <stop offset="56%" stopColor={fMain} />
                  <stop offset="86%" stopColor={fMain} />
                  <stop offset="100%" stopColor={fDark} />
                </linearGradient>
                <linearGradient id={id('creamTop')} x1="18%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor={fLight} />
                  <stop offset="62%" stopColor={fMain} />
                  <stop offset="100%" stopColor={fDark} />
                </linearGradient>
              </>
            )}

            {jamToppers.map(({ topper }, jIdx) => (
              <linearGradient
                key={`jam-g-${topper.id}`}
                id={id(`jamGrad${jIdx}`)}
                x1="12%"
                y1="0%"
                x2="88%"
                y2="100%"
              >
                <stop offset="0%" stopColor={topper.glossColor} stopOpacity="0.9" />
                <stop offset="35%" stopColor={topper.color} stopOpacity="0.88" />
                <stop offset="100%" stopColor={topper.accentColor} stopOpacity="0.9" />
              </linearGradient>
            ))}

            {dripToppers.map(({ topper, sub }, dIdx) => {
              const cMain = sub?.color ?? topper.color;
              const cDark = sub?.accentColor ?? topper.accentColor;
              const cGloss = sub?.secondaryColor ?? topper.glossColor;
              return (
                <linearGradient
                  key={`drip-g-${topper.id}-${sub?.id ?? 'base'}`}
                  id={id(`dripGrad${dIdx}`)}
                  x1="12%"
                  y1="0%"
                  x2="92%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor={cGloss} stopOpacity="0.96" />
                  <stop offset="28%" stopColor={cMain} />
                  <stop offset="78%" stopColor={cMain} />
                  <stop offset="100%" stopColor={cDark} />
                </linearGradient>
              );
            })}

            <radialGradient id={id('strawberryOuter')} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#EF5868" />
              <stop offset="56%" stopColor="#C82235" />
              <stop offset="100%" stopColor="#7C0F1D" />
            </radialGradient>
            <radialGradient id={id('strawberryFlesh')} cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#FFE6E8" />
              <stop offset="58%" stopColor="#F1808E" />
              <stop offset="100%" stopColor="#CE2D42" />
            </radialGradient>
            <radialGradient id={id('raspberry')} cx="35%" cy="25%" r="70%">
              <stop offset="0%" stopColor="#E65675" />
              <stop offset="60%" stopColor="#B01F42" />
              <stop offset="100%" stopColor="#6B0E26" />
            </radialGradient>
            <radialGradient id={id('blueberry')} cx="34%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#8192BE" />
              <stop offset="48%" stopColor="#3B476B" />
              <stop offset="100%" stopColor="#1D243C" />
            </radialGradient>
            <linearGradient id={id('mintLeaf')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8EB37F" />
              <stop offset="100%" stopColor="#4E6F44" />
            </linearGradient>
            <radialGradient id={id('chocoDrop')} cx="32%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#7B5343" />
              <stop offset="46%" stopColor="#381E14" />
              <stop offset="100%" stopColor="#1A0C07" />
            </radialGradient>
            <radialGradient id={id('pralineDark')} cx="32%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#7A5040" />
              <stop offset="52%" stopColor="#3C2016" />
              <stop offset="100%" stopColor="#1D0E08" />
            </radialGradient>
            <radialGradient id={id('pralineWhite')} cx="32%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F4EADA" />
              <stop offset="100%" stopColor="#D3C0A5" />
            </radialGradient>
          </defs>

          {/* ========== MATTE WHITE-CREAM CERAMIC PEDESTAL STAND (always steady) ========== */}
          <ellipse cx="210" cy="324" rx="116" ry="12" fill={`url(#${id('tableShadow')})`} />

          <g>
            <path
              d="M150 311 C150 303, 178 299, 210 299 C242 299, 270 303, 270 311 L273 316 C273 324, 244 328, 210 328 C176 328, 147 324, 147 316 Z"
              fill={`url(#${id('standFoot')})`}
            />
            <ellipse cx="210" cy="311" rx="60" ry="6.8" fill="#FCF9F5" opacity="0.65" />
            <path
              d="M188 265 C188 279, 182 300, 168 308 C184 314, 236 314, 252 308 C238 300, 232 279, 232 265 Z"
              fill={`url(#${id('standFoot')})`}
            />
            <path
              d="M186 266 C198 273, 222 273, 234 266 L232 278 C218 282, 202 282, 188 278 Z"
              fill="#7A665C"
              opacity="0.2"
            />
            <ellipse cx="210" cy="262" rx="148" ry="22.5" fill={`url(#${id('standLip')})`} />
            <ellipse
              cx="210"
              cy="256"
              rx="148"
              ry="21.5"
              fill={`url(#${id('standTop')})`}
              stroke="#E3D5C9"
              strokeWidth="0.9"
            />
            <ellipse
              cx="210"
              cy="256"
              rx="133"
              ry="17"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              opacity="0.72"
            />
          </g>

          {/* Soft ambient occlusion contact shadow under cake on plate */}
          <AnimatePresence>
            {hasAny && (
              <motion.ellipse
                key="plate-contact-shadow"
                cx="210"
                cy="257"
                rx="118"
                ry="15"
                fill={`url(#${id('cakeShadow')})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE_CAKE }}
              />
            )}
          </AnimatePresence>

          {/* Minimal dashed guide in empty state */}
          {!hasAny && (
            <ellipse
              cx="210"
              cy="254"
              rx="106"
              ry="13.5"
              fill="none"
              stroke="#C9B0A6"
              strokeWidth="1.2"
              strokeDasharray="4 6"
              opacity="0.7"
            />
          )}

          {/* ========== 3 SPONGE DISKS + 2 FILLING BANDS (pure in-place crossfade, zero bounce) ========== */}
          {SPONGE_DISKS.map((disk, dIdx) => {
            const band = dIdx < 2 ? FILLING_BANDS[dIdx] : null;
            return (
              <g key={`tier-${disk.key}`}>
                <AnimatePresence mode="sync">
                  {base && (
                    <motion.g
                      key={`base-${disk.key}-${base.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: baseDur, ease: EASE_CAKE }}
                    >
                      <g transform={`translate(0, ${disk.topY})`}>
                        <path
                          d="M96 9 L96 34 C96 44.5, 147 51, 210 51 C273 51, 324 44.5, 324 34 L324 9 Z"
                          fill={`url(#${id('spongeSide')})`}
                        />
                        <path
                          d="M96 9 L96 34 C96 44.5, 147 51, 210 51 C273 51, 324 44.5, 324 34 L324 9 Z"
                          fill={`url(#${id('crumbPattern')})`}
                        />
                        <path
                          d="M96 31 C96 41.5, 147 48, 210 48 C273 48, 324 41.5, 324 31 L324 34.5 C324 45, 273 51.5, 210 51.5 C147 51.5, 96 45, 96 34.5 Z"
                          fill={base.crustColor}
                          opacity="0.54"
                        />
                        <path
                          d="M96 9 C96 19, 147 25, 210 25 C273 25, 324 19, 324 9 L324 12 C324 22, 273 28, 210 28 C147 28, 96 22, 96 12 Z"
                          fill={base.crustColor}
                          opacity="0.3"
                        />
                        <g opacity="0.62">
                          {SPONGE_PORES.map((p, pi) => (
                            <ellipse
                              key={pi}
                              cx={p.cx + (pi % 2 === 0 ? disk.shift : -disk.shift)}
                              cy={p.cy + 13}
                              rx={p.rx}
                              ry={p.ry}
                              fill={base.crumbColor}
                            />
                          ))}
                        </g>
                        {base.id === 'vaniglia' && (
                          <g opacity="0.58">
                            {VANILLA_SPECKS.map((v, vi) => (
                              <circle
                                key={vi}
                                cx={v.x + disk.shift * 0.5}
                                cy={v.y + 11}
                                r="0.85"
                                fill="#46302C"
                              />
                            ))}
                          </g>
                        )}
                        {base.hasZest && (
                          <g opacity="0.92">
                            {LEMON_ZEST.map((z, zi) => (
                              <rect
                                key={zi}
                                x={z.x + disk.shift * 0.5}
                                y={z.y + 11}
                                width="3.5"
                                height="1.5"
                                rx="0.7"
                                fill="#EAB812"
                                transform={`rotate(${dIdx % 2 === 0 ? z.r : -z.r} ${z.x} ${z.y + 11})`}
                              />
                            ))}
                          </g>
                        )}
                        <ellipse
                          cx="210"
                          cy="9"
                          rx="114"
                          ry="16"
                          fill={`url(#${id('spongeTop')})`}
                        />
                        <path
                          d="M104 15 C104 26, 107 34, 114 39"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          opacity="0.24"
                        />
                      </g>
                    </motion.g>
                  )}
                </AnimatePresence>

                {band && (
                  <AnimatePresence mode="sync">
                    {filling && (
                      <motion.g
                        key={`fill-${band.key}-${fillingKey}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: baseDur, ease: EASE_CAKE }}
                      >
                        <g transform={`translate(0, ${band.topY})`}>
                          <path
                            d="M96 15 C112 24, 160 29, 210 29 C260 29, 308 24, 324 15 L324 20 C308 29, 260 34, 210 34 C160 34, 112 29, 96 20 Z"
                            fill="#38221D"
                            opacity="0.22"
                          />
                          <path
                            d="M92 7 C92 2, 108 -1, 132 -1 L288 -1 C312 -1, 328 2, 328 7 L327 16 C311 25, 286 27, 262 25 C240 29, 224 28, 210 28.5 C190 29, 170 27, 148 25 C124 26, 104 23, 93 16 Z"
                            fill={`url(#${id('creamSide')})`}
                            stroke={fDark}
                            strokeOpacity="0.24"
                            strokeWidth="0.6"
                          />
                          <path
                            d="M96 7 C118 12, 164 14.5, 210 14.5 C256 14.5, 302 12, 324 7 L324 10 C302 15, 256 17.5, 210 17.5 C164 17.5, 118 15, 96 10 Z"
                            fill="#3D2620"
                            opacity="0.16"
                          />
                          <path
                            d="M102 14 C126 21.5, 166 24, 210 24 C252 24, 294 20.5, 318 14"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            opacity="0.52"
                          />
                          {filling.hasSpecks && (
                            <g opacity={filling.hasSpecks === 'vanilla' ? 0.68 : 0.78}>
                              {CREAM_SPECKS.map((s, si) => (
                                <circle
                                  key={si}
                                  cx={s.x + (si % 2 === 0 ? -band.shift : band.shift)}
                                  cy={s.y + 8}
                                  r={filling.hasSpecks === 'vanilla' ? 0.85 : 1.35}
                                  fill={
                                    filling.hasSpecks === 'vanilla'
                                      ? '#4A3122'
                                      : filling.hasSpecks === 'pistachio'
                                      ? '#566A2B'
                                      : '#6C4326'
                                  }
                                />
                              ))}
                            </g>
                          )}
                        </g>
                      </motion.g>
                    )}
                  </AnimatePresence>
                )}
              </g>
            );
          })}

          {/* ========== TOP FILLING CROWN (pure in-place crossfade) ========== */}
          <AnimatePresence mode="sync">
            {filling && (
              <motion.g
                key={`top-crown-${fillingKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: baseDur, ease: EASE_CAKE }}
              >
                <ellipse
                  cx="210"
                  cy="126"
                  rx="114.5"
                  ry="16.5"
                  fill={`url(#${id('creamTop')})`}
                  stroke={fDark}
                  strokeOpacity="0.2"
                  strokeWidth="0.6"
                />

                {hasTuftedCrown &&
                  PIPED_TUFTS.map((tuft, ti) => (
                    <g key={ti}>
                      <ellipse
                        cx={tuft.cx}
                        cy={tuft.cy + 1.6}
                        rx={tuft.r * 1.08}
                        ry={tuft.r * 0.65}
                        fill={fDark}
                        opacity="0.2"
                      />
                      <ellipse
                        cx={tuft.cx}
                        cy={tuft.cy}
                        rx={tuft.r}
                        ry={tuft.r * 0.62}
                        fill={`url(#${id('creamTop')})`}
                      />
                      <ellipse
                        cx={tuft.cx - 2.3}
                        cy={tuft.cy - 1.9}
                        rx={tuft.r * 0.4}
                        ry={tuft.r * 0.2}
                        fill="#FFFFFF"
                        opacity="0.6"
                      />
                    </g>
                  ))}

                {hasGlossyCrown ? (
                  <>
                    <ellipse cx="174" cy="121" rx="44" ry="4.5" fill="#FFFFFF" opacity="0.34" />
                    <ellipse cx="256" cy="126" rx="22" ry="2.6" fill="#FFFFFF" opacity="0.2" />
                  </>
                ) : (
                  <path
                    d="M126 128 C158 119, 260 118, 294 128"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.35"
                  />
                )}

                {filling.hasSpecks && (
                  <g opacity={filling.hasSpecks === 'vanilla' ? 0.55 : 0.65}>
                    {CREAM_SPECKS.slice(0, 9).map((s, si) => (
                      <circle
                        key={si}
                        cx={s.x}
                        cy={120 + (si % 3) * 4}
                        r={filling.hasSpecks === 'vanilla' ? 0.85 : 1.3}
                        fill={
                          filling.hasSpecks === 'vanilla'
                            ? '#4A3122'
                            : filling.hasSpecks === 'pistachio'
                            ? '#566A2B'
                            : '#6C4326'
                        }
                      />
                    ))}
                  </g>
                )}
              </motion.g>
            )}
          </AnimatePresence>

          {/* ========== TOPPER LAYER 1: MARMELLATA (single clean fade + 4px settle) ========== */}
          <AnimatePresence mode="sync">
            {jamToppers.map(({ topper }, jIdx) => (
              <motion.g
                key={`jam-${topper.id}`}
                initial={topperEnter}
                animate={{ opacity: 1, y: 0 }}
                exit={topperExit}
                transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
              >
                <ellipse
                  cx="210"
                  cy="123"
                  rx="104"
                  ry="13"
                  fill={`url(#${id(`jamGrad${jIdx}`)})`}
                />
                <ellipse cx="176" cy="118" rx="34" ry="3.8" fill="#FFFFFF" opacity="0.28" />
                {JAM_BITS.map((b, bi) => (
                  <circle
                    key={bi}
                    cx={b.x}
                    cy={b.y}
                    r={b.r}
                    fill={topper.accentColor}
                    opacity="0.72"
                  />
                ))}
              </motion.g>
            ))}
          </AnimatePresence>

          {/* ========== TOPPER LAYER 2: LIQUID DRIPS (single clean block, zero clipPath animation) ========== */}
          <AnimatePresence mode="sync">
            {dripToppers.map(({ topper, sub }, dIdx) => {
              const isCaramel = topper.id === 'caramello-salato';
              const hasSeeds = Boolean(sub?.hasSeeds || topper.hasSeeds);
              const dripColor = sub?.color ?? topper.color;
              const dripGloss = sub?.secondaryColor ?? topper.glossColor;

              if (dIdx === 0) {
                return (
                  <motion.g
                    key={`drip-primary-${topper.id}-${sub?.id ?? 'default'}`}
                    initial={topperEnter}
                    animate={{ opacity: 1, y: 0 }}
                    exit={topperExit}
                    transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
                  >
                    <ellipse
                      cx="210"
                      cy="123"
                      rx="114.5"
                      ry="16.5"
                      fill={`url(#${id(`dripGrad${dIdx}`)})`}
                    />
                    <ellipse cx="170" cy="116" rx="44" ry="5" fill="#FFFFFF" opacity="0.34" />
                    <ellipse cx="256" cy="121" rx="22" ry="2.8" fill="#FFFFFF" opacity="0.2" />

                    {DRIP_TONGUES.map((t, ti) => {
                      const half = t.w * 0.5;
                      const path = `M${t.cx - half} 124 L${t.cx + half} 124 C${t.cx + half} ${
                        124 + t.len * 0.58
                      }, ${t.cx + half * 1.18} ${124 + t.len - 4}, ${t.cx} ${
                        124 + t.len
                      } C${t.cx - half * 1.18} ${124 + t.len - 4}, ${t.cx - half} ${
                        124 + t.len * 0.58
                      }, ${t.cx - half} 124 Z`;
                      return (
                        <g key={ti}>
                          <path
                            d={path}
                            fill="#2B1510"
                            opacity="0.2"
                            transform="translate(0, 2.4)"
                          />
                          <path d={path} fill={`url(#${id(`dripGrad${dIdx}`)})`} />
                          <path
                            d={`M${t.cx - 2.1} 131 L${t.cx - 2.1} ${124 + t.len - 10}`}
                            stroke="#FFFFFF"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            opacity="0.52"
                          />
                          <circle
                            cx={t.cx - 1.5}
                            cy={124 + t.len - 4.8}
                            r="1.45"
                            fill="#FFFFFF"
                            opacity="0.58"
                          />
                        </g>
                      );
                    })}

                    {hasSeeds && (
                      <g>
                        {PASSION_SEEDS.map((s, si) => (
                          <g key={si} transform={`rotate(${s.r} ${s.x} ${s.y})`}>
                            <ellipse cx={s.x} cy={s.y} rx="2.0" ry="3.0" fill="#2A170A" />
                            <circle cx={s.x - 0.5} cy={s.y - 0.9} r="0.6" fill="#FFE79E" />
                          </g>
                        ))}
                      </g>
                    )}

                    {isCaramel && (
                      <g>
                        {MALDON_FLAKES.map((f, fi) => (
                          <g
                            key={fi}
                            transform={`translate(${f.x}, ${f.y}) rotate(${f.rot}) scale(${f.s})`}
                          >
                            <polygon
                              points="0,-2.6 3.0,-0.6 2.0,2.4 -2.0,2.0 -2.8,-1.0"
                              fill="#FFFDF8"
                              fillOpacity="0.92"
                              stroke="#E8D2B2"
                              strokeWidth="0.45"
                            />
                          </g>
                        ))}
                      </g>
                    )}
                  </motion.g>
                );
              }

              // Secondary drip: clean static pastry drizzle fading in as one block
              return (
                <motion.g
                  key={`drip-second-${topper.id}-${sub?.id ?? 'default'}`}
                  initial={topperEnter}
                  animate={{ opacity: 1, y: 0 }}
                  exit={topperExit}
                  transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
                >
                  <path
                    d={ZIGZAG_DRIZZLE_PATH}
                    fill="none"
                    stroke="#2B1510"
                    strokeWidth="6.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.16"
                    transform="translate(0, 1.8)"
                  />
                  <path
                    d={ZIGZAG_DRIZZLE_PATH}
                    fill="none"
                    stroke={dripColor}
                    strokeWidth="5.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={ZIGZAG_DRIZZLE_PATH}
                    fill="none"
                    stroke={dripGloss}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.58"
                    transform="translate(0, -1)"
                  />
                </motion.g>
              );
            })}
          </AnimatePresence>

          {/* ========== TOPPER LAYER 3: SOLID TOPPERS (unified block fade + 4px settle) ========== */}
          <AnimatePresence mode="sync">
            {solidToppers.map(({ topper, sub }) => {
              if (topper.kind === 'fruit') {
                return (
                  <motion.g
                    key="topper-fruit"
                    initial={topperEnter}
                    animate={{ opacity: 1, y: 0 }}
                    exit={topperExit}
                    transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
                  >
                    {[
                      { x: 158, y: 109, rot: -28 },
                      { x: 256, y: 108, rot: 26 },
                      { x: 205, y: 104, rot: -6 },
                    ].map((leaf, li) => (
                      <g
                        key={`leaf-${li}`}
                        transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rot})`}
                      >
                        <path
                          d="M0 0 C-6 -8, -4 -18, 0 -22 C4 -18, 7 -8, 0 0 Z"
                          fill={`url(#${id('mintLeaf')})`}
                        />
                        <path
                          d="M0 -2 L0 -17"
                          stroke="#D3E8C8"
                          strokeWidth="0.7"
                          opacity="0.65"
                        />
                      </g>
                    ))}

                    {[
                      { x: 168, y: 114, rot: -16, s: 1.02 },
                      { x: 238, y: 114, rot: 18, s: 0.98 },
                    ].map((st, si) => (
                      <g key={`straw-${si}`}>
                        <ellipse
                          cx={st.x}
                          cy={st.y + 11}
                          rx="11.5"
                          ry="3.6"
                          fill="#3B1D1A"
                          opacity="0.24"
                        />
                        <g transform={`translate(${st.x}, ${st.y}) rotate(${st.rot}) scale(${st.s})`}>
                          <path
                            d="M0 -11 C12 -11, 13.5 2, 0 13 C-13.5 2, -12 -11, 0 -11 Z"
                            fill={`url(#${id('strawberryOuter')})`}
                          />
                          <path
                            d="M0 -7.5 C8 -7.5, 9.2 1.8, 0 9.6 C-9.2 1.8, -8 -7.5, 0 -7.5 Z"
                            fill={`url(#${id('strawberryFlesh')})`}
                          />
                          <path
                            d="M0 -4 L0 6.2 M0 -1 L-4 -3 M0 -1 L4 -3 M0 2.5 L-3.2 0.8 M0 2.5 L3.2 0.8"
                            stroke="#FFF5F6"
                            strokeWidth="1.05"
                            strokeLinecap="round"
                            opacity="0.72"
                          />
                          {[
                            [-7.2, -1],
                            [7.2, -1],
                            [-6, 4.2],
                            [6, 4.2],
                          ].map(([sx, sy], sIdx) => (
                            <ellipse key={sIdx} cx={sx} cy={sy} rx="0.8" ry="1.2" fill="#F8D97B" />
                          ))}
                          <path
                            d="M0 -10 L-8 -13 L-3 -8 L0 -14 L3 -8 L8 -13 Z"
                            fill="#5A7F4B"
                          />
                        </g>
                      </g>
                    ))}

                    {[
                      { x: 198, y: 111, s: 1.0 },
                      { x: 140, y: 120, s: 0.9 },
                      { x: 266, y: 119, s: 0.94 },
                      { x: 214, y: 124, s: 0.9 },
                    ].map((rb, ri) => (
                      <g key={`rasp-${ri}`}>
                        <ellipse
                          cx={rb.x}
                          cy={rb.y + 8}
                          rx={8.8 * rb.s}
                          ry={3.0 * rb.s}
                          fill="#3B1D1A"
                          opacity="0.24"
                        />
                        <g transform={`translate(${rb.x}, ${rb.y}) scale(${rb.s})`}>
                          {[
                            [-4.2, -3],
                            [0, -4.4],
                            [4.2, -3],
                            [-5.2, 1.4],
                            [-1.7, 0.5],
                            [1.9, 0.5],
                            [5.2, 1.4],
                            [-2.8, 5],
                            [0.8, 5.5],
                            [3.8, 4.8],
                          ].map(([dx, dy], di) => (
                            <g key={di}>
                              <circle cx={dx} cy={dy} r="3.2" fill={`url(#${id('raspberry')})`} />
                              <circle
                                cx={dx - 1.0}
                                cy={dy - 1.1}
                                r="0.95"
                                fill="#FFA4B8"
                                opacity="0.65"
                              />
                            </g>
                          ))}
                        </g>
                      </g>
                    ))}

                    {[
                      { x: 156, y: 126, r: 5.8 },
                      { x: 183, y: 122, r: 5.5 },
                      { x: 230, y: 126, r: 5.7 },
                      { x: 251, y: 123, r: 5.2 },
                      { x: 282, y: 124, r: 5.4 },
                      { x: 124, y: 124, r: 5.0 },
                    ].map((bb, bi) => (
                      <g key={`blue-${bi}`}>
                        <ellipse
                          cx={bb.x}
                          cy={bb.y + bb.r - 0.5}
                          rx={bb.r * 0.9}
                          ry="2.1"
                          fill="#2B1C1B"
                          opacity="0.22"
                        />
                        <circle cx={bb.x} cy={bb.y} r={bb.r} fill={`url(#${id('blueberry')})`} />
                        <circle
                          cx={bb.x - bb.r * 0.3}
                          cy={bb.y - bb.r * 0.28}
                          r={bb.r * 0.26}
                          fill="#C7D3EE"
                          opacity="0.58"
                        />
                        <circle cx={bb.x + 1} cy={bb.y - bb.r * 0.55} r="1.3" fill="#1D2238" />
                      </g>
                    ))}
                  </motion.g>
                );
              }

              if (topper.kind === 'drops') {
                return (
                  <motion.g
                    key="topper-drops"
                    initial={topperEnter}
                    animate={{ opacity: 1, y: 0 }}
                    exit={topperExit}
                    transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
                  >
                    {CHOCO_DROPS.map((d, di) => (
                      <g
                        key={di}
                        transform={`translate(${d.x}, ${d.y}) rotate(${d.r}) scale(${d.s})`}
                      >
                        <ellipse cx="0" cy="4.2" rx="5.2" ry="2.1" fill="#2A1610" opacity="0.26" />
                        <path
                          d="M0 -7.6 C1.5 -2.8, 5.8 0.2, 5.0 3.6 C4.3 6.2, -4.3 6.2, -5.0 3.6 C-5.8 0.2, -1.5 -2.8, 0 -7.6 Z"
                          fill={`url(#${id('chocoDrop')})`}
                        />
                        <path
                          d="M-1.9 -1.2 C-2.8 1, -2.3 2.6, -1.1 3.2"
                          stroke="#A37867"
                          strokeWidth="1.15"
                          strokeLinecap="round"
                          opacity="0.68"
                        />
                      </g>
                    ))}
                  </motion.g>
                );
              }

              if (topper.kind === 'pralines') {
                const isWhite = sub?.id === 'bianche';
                return (
                  <motion.g
                    key={`topper-pralines-${sub?.id ?? 'default'}`}
                    initial={topperEnter}
                    animate={{ opacity: 1, y: 0 }}
                    exit={topperExit}
                    transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
                  >
                    {PRALINE_COORDS.map((p, pi) => (
                      <g key={pi}>
                        <ellipse
                          cx={p.x}
                          cy={p.y + p.r - 1}
                          rx={p.r * 0.9}
                          ry="2.2"
                          fill="#381E17"
                          opacity="0.25"
                        />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={p.r}
                          fill={`url(#${id(isWhite ? 'pralineWhite' : 'pralineDark')})`}
                          stroke={isWhite ? '#D5C3A8' : '#26130C'}
                          strokeWidth="0.6"
                        />
                        <ellipse
                          cx={p.x - p.r * 0.32}
                          cy={p.y - p.r * 0.3}
                          rx={p.r * 0.32}
                          ry={p.r * 0.2}
                          fill="#FFFFFF"
                          opacity={isWhite ? 0.92 : 0.62}
                          transform={`rotate(-24 ${p.x - p.r * 0.32} ${p.y - p.r * 0.3})`}
                        />
                      </g>
                    ))}
                  </motion.g>
                );
              }

              if (topper.kind === 'crumble') {
                const isPistachio = sub?.id === 'pistacchi';
                const shades = isPistachio
                  ? ['#8EA842', '#A8BF58', '#6B822A']
                  : ['#C89B62', '#DEB985', '#9E703B'];
                return (
                  <motion.g
                    key={`topper-crumble-${sub?.id ?? 'default'}`}
                    initial={topperEnter}
                    animate={{ opacity: 1, y: 0 }}
                    exit={topperExit}
                    transition={{ duration: prefersReduced ? 0.12 : 0.28, ease: EASE_CAKE }}
                  >
                    {GRANELLA_SHARDS.map((c, ci) => (
                      <g
                        key={ci}
                        transform={`translate(${c.x + c.w / 2}, ${c.y + c.h / 2}) rotate(${c.rot})`}
                      >
                        <rect
                          x={-c.w / 2}
                          y={-c.h / 2 + 1.4}
                          width={c.w}
                          height={c.h}
                          rx="1.1"
                          fill="#3A251B"
                          opacity="0.18"
                        />
                        <rect
                          x={-c.w / 2}
                          y={-c.h / 2}
                          width={c.w}
                          height={c.h}
                          rx="1.1"
                          fill={shades[ci % shades.length]}
                        />
                      </g>
                    ))}
                  </motion.g>
                );
              }

              return null;
            })}
          </AnimatePresence>
        </svg>
      </div>

      {/* Reserved fixed min-height summary slot so layout never shifts */}
      <div className="mt-2 min-h-[40px] flex items-center justify-center w-full">
        <AnimatePresence mode="wait">
          <motion.p
            key={summary || 'empty'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_CAKE }}
            className={`text-center font-medium text-[#4B3531] leading-snug ${
              compact
                ? 'text-[12px] max-w-[330px] line-clamp-2'
                : 'text-[14.5px] max-w-[360px]'
            }`}
            aria-live="polite"
            data-testid="cake-summary"
          >
            {summary || (
              <span className="text-[#7A6059] font-normal">
                Scegli una base per iniziare
              </span>
            )}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
