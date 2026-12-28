import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Info, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CAKE_BASES,
  CAKE_FILLINGS,
  CAKE_TOPPERS,
  EMPTY_CAKE_SELECTION,
  MAX_TOPPERS,
  type CakeOrderDetails,
  type CakeSelection,
  type SubOption,
} from '../data/bakeryData';
import { buildWhatsAppUrl, toggleTopperSelection } from '../utils/cakeLogic';
import { EASE_SILK } from '../utils/motion';
import { CakePreview } from './CakePreview';
import { IngredientImage } from './IngredientImage';

interface CakeConfiguratorProps {
  selection: CakeSelection;
  onChange: (next: CakeSelection) => void;
}

interface ActiveInfoItem {
  key: string;
  name: string;
  description: string;
}

function AnimatedCheck() {
  const prefersReduced = useReducedMotion();
  return (
    <span
      className="w-5.5 h-5.5 rounded-full bg-[#D98C9E] text-white flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(217,140,158,0.4)] pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 16 16"
        className="w-3.5 h-3.5 fill-none stroke-current"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M3.5 8.5L6.6 11.4L12.5 4.8"
          initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, ease: EASE_SILK }}
        />
      </svg>
    </span>
  );
}

interface InfoTriggerButtonProps {
  itemKey: string;
  name: string;
  description: string;
  isOpen: boolean;
  onToggle: (item: ActiveInfoItem) => void;
}

function InfoTriggerButton({
  itemKey,
  name,
  description,
  isOpen,
  onToggle,
}: InfoTriggerButtonProps) {
  return (
    <button
      type="button"
      data-info-trigger="true"
      aria-label={`Informazioni su ${name}`}
      aria-expanded={isOpen}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle({ key: itemKey, name, description });
      }}
      className={`absolute top-2 right-2 z-10 w-7 h-7 rounded-full flex items-center justify-center transition-all active:scale-[0.94] cursor-pointer ${
        isOpen
          ? 'bg-[#F8E9DC] text-[#4B3531]'
          : 'text-[#8A726C] hover:text-[#4B3531] hover:bg-[#F8E9DC]'
      }`}
    >
      <Info className="w-3.5 h-3.5" strokeWidth={1.9} />
    </button>
  );
}

interface InfoPopoverCardProps {
  item: ActiveInfoItem;
  alignClass?: string;
  onClose: () => void;
}

function InfoPopoverCard({
  item,
  alignClass = 'left-0',
  onClose,
}: InfoPopoverCardProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      data-info-popover="true"
      role="dialog"
      aria-label={`Descrizione ${item.name}`}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
      transition={{ duration: 0.2, ease: EASE_SILK }}
      onClick={(e) => e.stopPropagation()}
      className={`absolute top-[calc(100%+8px)] z-30 w-[264px] rounded-[18px] bg-white p-4 shadow-[0_10px_30px_rgba(75,53,49,0.12)] text-left ${alignClass}`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <p className="text-[13.5px] font-semibold text-[#4B3531] leading-snug">
          {item.name}
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          aria-label="Chiudi descrizione"
          className="w-5 h-5 rounded-full flex items-center justify-center text-[#8A726C] hover:text-[#4B3531] hover:bg-[#F8E9DC] shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" strokeWidth={2.2} />
        </button>
      </div>
      <p className="text-[13px] text-[#6A524C] leading-relaxed">{item.description}</p>
    </motion.div>
  );
}

interface SubOptionStripProps {
  label: string;
  options: SubOption[];
  selectedId: string | null;
  onSelect: (subId: string) => void;
}

function SubOptionStrip({ label, options, selectedId, onSelect }: SubOptionStripProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: 0.32, ease: EASE_SILK }}
      className="mt-3.5 rounded-[24px] bg-[#FDF2F4] p-3.5"
    >
      <p className="text-[13px] font-medium text-[#4B3531] mb-2.5">{label}</p>
      <div className="flex flex-wrap gap-2.5">
        {options.map((sub) => {
          const active = selectedId === sub.id;
          return (
            <motion.button
              key={sub.id}
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              onClick={() => onSelect(sub.id)}
              aria-pressed={active}
              className={`group flex items-center gap-2.5 rounded-2xl pr-3.5 p-1.5 text-left transition-all duration-300 border-[1.5px] cursor-pointer min-h-[48px] bg-white ${
                active
                  ? 'border-[#D98C9E] shadow-[0_5px_14px_rgba(217,140,158,0.18)] text-[#4B3531]'
                  : 'border-transparent hover:border-[#EBC4CE] shadow-[0_3px_10px_rgba(75,53,49,0.04)] text-[#4B3531]'
              }`}
            >
              <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 ring-1 ring-[#46302C]/6">
                <IngredientImage
                  src={sub.image}
                  alt={sub.label}
                  fallbackColor={sub.color}
                  fallbackAccent={sub.secondaryColor}
                  className={`w-full h-full transition-transform duration-500 ease-out ${
                    active ? 'scale-[1.06]' : 'group-hover:scale-[1.08]'
                  }`}
                />
              </div>
              <span className="text-[13.5px] font-medium leading-tight whitespace-nowrap">
                {sub.shortLabel}
              </span>
              {active && <AnimatedCheck />}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

export function CakeConfigurator({ selection, onChange }: CakeConfiguratorProps) {
  const prefersReduced = useReducedMotion();
  const [details, setDetails] = useState<CakeOrderDetails>({
    date: '',
    guests: '',
    notes: '',
  });
  const [activeInfo, setActiveInfo] = useState<ActiveInfoItem | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChangeMq = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChangeMq);
    return () => mq.removeEventListener('change', onChangeMq);
  }, []);

  useEffect(() => {
    if (!activeInfo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveInfo(null);
    };
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-info-popover="true"]') ||
        target.closest('[data-info-trigger="true"]')
      ) {
        return;
      }
      setActiveInfo(null);
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [activeInfo]);

  const handleToggleInfo = (item: ActiveInfoItem) => {
    setActiveInfo((prev) => (prev?.key === item.key ? null : item));
  };

  const activeFilling = CAKE_FILLINGS.find((f) => f.id === selection.fillingId);
  const selectedTopperCount = selection.toppers.length;
  const toppersFull = selectedTopperCount >= MAX_TOPPERS;
  const whatsAppUrl = buildWhatsAppUrl(selection, details);
  const hasAnySelection = Boolean(
    selection.baseId || selection.fillingId || selection.toppers.length > 0
  );

  const handleSelectBase = (baseId: string) => {
    onChange({
      ...selection,
      baseId: selection.baseId === baseId ? null : baseId,
    });
  };

  const handleSelectFilling = (fillingId: string) => {
    if (selection.fillingId === fillingId) {
      onChange({ ...selection, fillingId: null, fillingSubId: null });
      return;
    }
    const def = CAKE_FILLINGS.find((f) => f.id === fillingId);
    onChange({
      ...selection,
      fillingId,
      fillingSubId: def?.subOptions?.[0]?.id ?? null,
    });
  };

  const handleSelectFillingSub = (subId: string) => {
    onChange({ ...selection, fillingSubId: subId });
  };

  const handleToggleTopper = (topperId: string) => {
    onChange({
      ...selection,
      toppers: toggleTopperSelection(selection.toppers, topperId),
    });
  };

  const handleSelectTopperSub = (topperId: string, subId: string) => {
    onChange({
      ...selection,
      toppers: toggleTopperSelection(selection.toppers, topperId, subId),
    });
  };

  const handleClearAll = () => {
    onChange(EMPTY_CAKE_SELECTION);
  };

  const mobileInfoSheet =
    typeof document !== 'undefined' && isMobile
      ? createPortal(
          <AnimatePresence>
            {activeInfo && (
              <motion.div
                key={`mobile-info-${activeInfo.key}`}
                data-info-popover="true"
                role="dialog"
                aria-label={`Descrizione ${activeInfo.name}`}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.2, ease: EASE_SILK }}
                className="sm:hidden fixed inset-x-4 bottom-20 z-50 rounded-[20px] bg-white p-4 shadow-[0_14px_36px_rgba(75,53,49,0.16)]"
              >
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <p className="text-[14px] font-semibold text-[#4B3531] leading-snug">
                    {activeInfo.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveInfo(null)}
                    aria-label="Chiudi descrizione"
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[#8A726C] hover:text-[#4B3531] hover:bg-[#F8E9DC] shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </button>
                </div>
                <p className="text-[13.5px] text-[#6A524C] leading-relaxed">
                  {activeInfo.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <section className="py-10 sm:py-14 lg:py-16">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Compact page heading */}
        <div className="max-w-[56ch] mb-8 lg:mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E6F68] mb-2.5">
            Il menù
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-normal text-[#4B3531] leading-[1.08] tracking-[-0.02em] text-balance">
            Crea la tua torta
          </h1>
          <p className="mt-3 text-[15px] sm:text-base text-[#7A6059] leading-relaxed">
            In base ai prodotti di stagione alcuni gusti possono variare: te lo confermerò appena mi scriverai.
          </p>
        </div>

        {/* Mobile sticky compact cake preview (compact <= ~30% of 844px viewport) */}
        <div className="lg:hidden sticky top-[64px] z-20 -mx-5 sm:-mx-8 px-5 sm:px-8 py-2 mb-7 bg-[#FCF3EA] shadow-[0_6px_16px_rgba(75,53,49,0.05)]">
          <div className="max-w-[300px] sm:max-w-[340px] mx-auto rounded-[24px] bg-white px-2 py-0.5 shadow-[0_8px_24px_rgba(75,53,49,0.055)]">
            <CakePreview selection={selection} compact />
          </div>
        </div>

        {/* 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Desktop sticky live cake stage — pure flat white, zero border */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-[32px] bg-white shadow-[0_8px_28px_rgba(75,53,49,0.055)] p-7">
              <CakePreview selection={selection} />
              {hasAnySelection && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[13.5px] font-medium text-[#7A6059] hover:text-[#4B3531] active:scale-[0.98] underline underline-offset-4 decoration-[#DFC8BE] transition-all cursor-pointer min-h-[44px] px-4 rounded-full"
                  >
                    Svuota
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right column: ingredient selections */}
          <div className="lg:col-span-7 space-y-10">
            {/* Step 1: Base */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-2xl font-normal text-[#4B3531]">
                  1. Scegli la base
                </h2>
                <span className="text-[13px] text-[#7A6059]">Scelta singola</span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {CAKE_BASES.map((base, idx) => {
                  const active = selection.baseId === base.id;
                  const infoKey = `base-${base.id}`;
                  const infoOpen = activeInfo?.key === infoKey;
                  return (
                    <div key={base.id} className="relative">
                      <motion.button
                        type="button"
                        whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                        onClick={() => handleSelectBase(base.id)}
                        aria-pressed={active}
                        className={`group w-full flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3.5 p-3 rounded-[26px] text-left border-[1.5px] transition-all duration-300 cursor-pointer min-h-[88px] ${
                          active
                            ? 'bg-[#FDF2F4] border-[#D98C9E] shadow-[0_8px_22px_rgba(217,140,158,0.16)]'
                            : 'bg-white border-transparent hover:border-[#EBC4CE] shadow-[0_6px_20px_rgba(75,53,49,0.045)]'
                        }`}
                      >
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 ring-1 ring-[#46302C]/6">
                          <IngredientImage
                            src={base.image}
                            alt={base.name}
                            fallbackColor={base.spongeMain}
                            fallbackAccent={base.spongeTop}
                            className={`w-full h-full transition-transform duration-500 ease-out ${
                              active ? 'scale-[1.24]' : 'scale-[1.18] group-hover:scale-[1.26]'
                            }`}
                          />
                        </div>
                        <span className="text-[13.5px] sm:text-[14.5px] font-medium text-[#4B3531] leading-snug sm:pr-7 pb-1">
                          {base.name}
                        </span>
                      </motion.button>

                      {/* Info button (top-right) — never overlaps checkmark */}
                      <InfoTriggerButton
                        itemKey={infoKey}
                        name={base.name}
                        description={base.description}
                        isOpen={infoOpen}
                        onToggle={handleToggleInfo}
                      />

                      {/* Checkmark (bottom-right) */}
                      {active && (
                        <span className="absolute bottom-2.5 right-2.5 pointer-events-none">
                          <AnimatedCheck />
                        </span>
                      )}

                      <AnimatePresence>
                        {!isMobile && infoOpen && activeInfo && (
                          <InfoPopoverCard
                            item={activeInfo}
                            alignClass={idx % 2 === 1 ? 'right-0' : 'left-0'}
                            onClose={() => setActiveInfo(null)}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Filling */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-2xl font-normal text-[#4B3531]">
                  2. Scegli la farcitura
                </h2>
                <span className="text-[13px] text-[#7A6059]">Scelta singola</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                {CAKE_FILLINGS.map((filling, idx) => {
                  const active = selection.fillingId === filling.id;
                  const infoKey = `fill-${filling.id}`;
                  const infoOpen = activeInfo?.key === infoKey;
                  return (
                    <div key={filling.id} className="relative flex">
                      <motion.button
                        type="button"
                        whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                        onClick={() => handleSelectFilling(filling.id)}
                        aria-pressed={active}
                        className={`group w-full flex flex-col items-start gap-3 p-3 rounded-[26px] text-left border-[1.5px] transition-all duration-300 cursor-pointer ${
                          active
                            ? 'bg-[#FDF2F4] border-[#D98C9E] shadow-[0_8px_22px_rgba(217,140,158,0.16)]'
                            : 'bg-white border-transparent hover:border-[#EBC4CE] shadow-[0_6px_20px_rgba(75,53,49,0.045)]'
                        }`}
                      >
                        <div className="relative w-full aspect-square max-w-[92px] rounded-2xl overflow-hidden ring-1 ring-[#46302C]/6">
                          <IngredientImage
                            src={filling.image}
                            alt={filling.name}
                            fallbackColor={filling.creamMain}
                            fallbackAccent={filling.creamLight}
                            className={`w-full h-full transition-transform duration-500 ease-out ${
                              active ? 'scale-[1.05]' : 'group-hover:scale-[1.07]'
                            }`}
                          />
                        </div>
                        <span className="text-[13.5px] font-medium text-[#4B3531] leading-snug pr-7 pb-1">
                          {filling.name}
                        </span>
                      </motion.button>

                      <InfoTriggerButton
                        itemKey={infoKey}
                        name={filling.name}
                        description={filling.description}
                        isOpen={infoOpen}
                        onToggle={handleToggleInfo}
                      />

                      {active && (
                        <span className="absolute bottom-2.5 right-2.5 pointer-events-none">
                          <AnimatedCheck />
                        </span>
                      )}

                      <AnimatePresence>
                        {!isMobile && infoOpen && activeInfo && (
                          <InfoPopoverCard
                            item={activeInfo}
                            alignClass={`${idx % 2 === 1 ? 'right-0' : 'left-0'} ${
                              idx % 3 === 2
                                ? 'md:left-auto md:right-0'
                                : 'md:left-0 md:right-auto'
                            }`}
                            onClose={() => setActiveInfo(null)}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <AnimatePresence>
                {activeFilling?.subOptions && (
                  <SubOptionStrip
                    label="Quale cioccolato preferisci per la ganache?"
                    options={activeFilling.subOptions}
                    selectedId={selection.fillingSubId}
                    onSelect={handleSelectFillingSub}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Step 3: Toppers */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-2xl font-normal text-[#4B3531]">
                  3. Scegli fino a 3 topper
                </h2>
                <span
                  className="text-[13.5px] font-medium text-[#7A6059] tabular-nums"
                  data-testid="topper-counter"
                >
                  {selectedTopperCount} / {MAX_TOPPERS}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                {CAKE_TOPPERS.map((topper, idx) => {
                  const selectedEntry = selection.toppers.find((t) => t.id === topper.id);
                  const active = Boolean(selectedEntry);
                  const disabled = !active && toppersFull;
                  const infoKey = `top-${topper.id}`;
                  const infoOpen = activeInfo?.key === infoKey;
                  return (
                    <div key={topper.id} className="relative flex">
                      <motion.button
                        type="button"
                        disabled={disabled}
                        whileTap={!disabled && !prefersReduced ? { scale: 0.975 } : undefined}
                        onClick={() => handleToggleTopper(topper.id)}
                        aria-pressed={active}
                        className={`group w-full flex flex-col items-start gap-3 p-3 rounded-[26px] text-left border-[1.5px] transition-all duration-300 ${
                          active
                            ? 'bg-[#FDF2F4] border-[#D98C9E] shadow-[0_8px_22px_rgba(217,140,158,0.16)] cursor-pointer'
                            : disabled
                            ? 'bg-white/80 border-transparent opacity-45 cursor-not-allowed'
                            : 'bg-white border-transparent hover:border-[#EBC4CE] shadow-[0_6px_20px_rgba(75,53,49,0.045)] cursor-pointer'
                        }`}
                      >
                        <div className="relative w-full aspect-square max-w-[92px] rounded-2xl overflow-hidden ring-1 ring-[#46302C]/6">
                          <IngredientImage
                            src={topper.image}
                            alt={topper.name}
                            fallbackColor={topper.color}
                            fallbackAccent={topper.glossColor}
                            className={`w-full h-full transition-transform duration-500 ease-out ${
                              active
                                ? 'scale-[1.05]'
                                : disabled
                                ? ''
                                : 'group-hover:scale-[1.07]'
                            }`}
                          />
                        </div>
                        <span className="text-[13.5px] font-medium text-[#4B3531] leading-snug pr-7 pb-1">
                          {topper.name}
                        </span>
                      </motion.button>

                      {/* Info stays accessible even when topper cap is reached */}
                      <InfoTriggerButton
                        itemKey={infoKey}
                        name={topper.name}
                        description={topper.description}
                        isOpen={infoOpen}
                        onToggle={handleToggleInfo}
                      />

                      {active && (
                        <span className="absolute bottom-2.5 right-2.5 pointer-events-none">
                          <AnimatedCheck />
                        </span>
                      )}

                      <AnimatePresence>
                        {!isMobile && infoOpen && activeInfo && (
                          <InfoPopoverCard
                            item={activeInfo}
                            alignClass={`${idx % 2 === 1 ? 'right-0' : 'left-0'} ${
                              idx % 3 === 2
                                ? 'md:left-auto md:right-0'
                                : 'md:left-0 md:right-auto'
                            }`}
                            onClose={() => setActiveInfo(null)}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <AnimatePresence>
                {toppersFull && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mt-3 text-[13.5px] text-[#7A6059]"
                    role="status"
                  >
                    Puoi scegliere fino a 3 topper.
                  </motion.p>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {selection.toppers.map((entry) => {
                  const def = CAKE_TOPPERS.find((t) => t.id === entry.id);
                  if (!def?.subOptions) return null;
                  const subTitle =
                    def.id === 'coulis'
                      ? 'Quale gusto di coulis?'
                      : def.id === 'praline'
                      ? 'Quali praline preferisci?'
                      : 'Che tipo di granella?';
                  return (
                    <SubOptionStrip
                      key={`sub-${def.id}`}
                      label={subTitle}
                      options={def.subOptions}
                      selectedId={entry.subId}
                      onSelect={(subId) => handleSelectTopperSub(def.id, subId)}
                    />
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Closing order details card — flat white, zero border */}
            <div className="rounded-[30px] bg-white shadow-[0_8px_28px_rgba(75,53,49,0.055)] p-5 sm:p-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="cake-date"
                    className="block text-[13px] font-medium text-[#4B3531] mb-1.5"
                  >
                    Data festa
                  </label>
                  <input
                    id="cake-date"
                    type="date"
                    value={details.date}
                    onChange={(e) => setDetails({ ...details, date: e.target.value })}
                    className="w-full rounded-2xl bg-[#FCF3EA] border-[1.5px] border-transparent px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#4B3531] min-h-[48px] focus:border-[#D98C9E] transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cake-guests"
                    className="block text-[13px] font-medium text-[#4B3531] mb-1.5"
                  >
                    Per quante persone
                  </label>
                  <input
                    id="cake-guests"
                    type="text"
                    inputMode="numeric"
                    placeholder="es. 15-20"
                    value={details.guests}
                    onChange={(e) => setDetails({ ...details, guests: e.target.value })}
                    className="w-full rounded-2xl bg-[#FCF3EA] border-[1.5px] border-transparent px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#4B3531] placeholder:text-[#9A7E77] min-h-[48px] focus:border-[#D98C9E] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cake-notes"
                  className="block text-[13px] font-medium text-[#4B3531] mb-1.5"
                >
                  Colori, tema o dedica
                </label>
                <input
                  id="cake-notes"
                  type="text"
                  placeholder="es. Tema, colori o scritta auguri"
                  value={details.notes}
                  onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                  className="w-full rounded-2xl bg-[#FCF3EA] border-[1.5px] border-transparent px-3.5 py-2.5 text-[16px] sm:text-[15px] text-[#4B3531] placeholder:text-[#9A7E77] min-h-[48px] focus:border-[#D98C9E] transition-colors"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="whatsapp-cta"
                  className="btn-artisan inline-flex items-center justify-center gap-2.5 rounded-full font-medium text-[15px] px-7 py-3.5 whitespace-nowrap min-h-[52px]"
                >
                  <MessageCircle className="w-4.5 h-4.5 shrink-0" strokeWidth={2} />
                  <span>Chiedi preventivo su WhatsApp</span>
                </a>

                {hasAnySelection && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[13.5px] text-[#7A6059] hover:text-[#4B3531] active:scale-[0.98] underline underline-offset-4 decoration-[#DFC8BE] transition-all cursor-pointer min-h-[44px] px-2"
                  >
                    Svuota scelte
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Viewport-safe mobile info sheet */}
      {mobileInfoSheet}
    </section>
  );
}
