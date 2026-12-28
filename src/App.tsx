import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { CakeConfigurator } from './components/CakeConfigurator';
import { ChatWidget } from './components/ChatWidget';
import { ReviewsMarquee } from './components/ReviewsMarquee';
import {
  BAKERY_CONTACT,
  BAKERY_MEDIA,
  DEFAULT_CAKE_SELECTION,
  type CakeSelection,
} from './data/bakeryData';
import {
  CLIP_REVEAL,
  EASE_SILK,
  PAGE_TRANSITION,
  REVEAL_ITEM,
  STAGGER_CONTAINER,
} from './utils/motion';

export type PageRoute = 'home' | 'menu' | 'chi-sono' | 'contatti';

const NAV_ITEMS: Array<{ route: PageRoute; hash: string; label: string }> = [
  { route: 'home', hash: '#home', label: 'Home' },
  { route: 'menu', hash: '#menu', label: 'Menù' },
  { route: 'chi-sono', hash: '#chi-sono', label: 'Chi sono' },
  { route: 'contatti', hash: '#contatti', label: 'Contatti' },
];

function parseHashRoute(hash: string): PageRoute {
  const cleaned = hash.replace(/^#/, '').trim().toLowerCase();
  if (cleaned === 'menu') return 'menu';
  if (cleaned === 'chi-sono') return 'chi-sono';
  if (cleaned === 'contatti') return 'contatti';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : 'home'
  );
  const [cakeSelection, setCakeSelection] = useState<CakeSelection>(DEFAULT_CAKE_SELECTION);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setMobileMenuOpen(false);
    setRoute(nextRoute);
    const nextHash = `#${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FCF3EA] text-[#4B3531] flex flex-col">
        {/* ================= HEADER (flat pastel pink #F9DCE2, zero border) ================= */}
        <header className="sticky top-0 z-30 h-16 bg-[#F9DCE2]">
          <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-6">
            {/* Left: original monogram + brand name */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
            >
              <BrandMark />
              <span className="font-display text-[17px] sm:text-[18.5px] font-medium text-[#4B3531] tracking-[-0.015em]">
                {BAKERY_CONTACT.brandName}
              </span>
            </button>

            {/* Right: 4 clean navigation tabs with borderless sliding white pill + Instagram icon */}
            <nav
              aria-label="Navigazione principale"
              className="hidden md:flex items-center gap-1.5"
            >
              {NAV_ITEMS.map((item) => {
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => navigate(item.route)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative px-4 py-2 rounded-full text-[14.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-[#4B3531]'
                        : 'text-[#6A4E48] hover:text-[#4B3531]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{ duration: 0.42, ease: EASE_SILK }}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_2px_10px_rgba(75,53,49,0.06)] z-0"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}

              <a
                href={BAKERY_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${BAKERY_CONTACT.instagramHandle}`}
                className="ml-2 w-9 h-9 rounded-full flex items-center justify-center text-[#4B3531] hover:bg-white/70 transition-colors shrink-0"
              >
                <Instagram className="w-4.5 h-4.5" strokeWidth={1.8} />
              </a>
            </nav>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Chiudi menù' : 'Apri menù'}
              className="md:hidden w-11 h-11 rounded-full flex items-center justify-center text-[#4B3531] hover:bg-white/60 active:scale-[0.96] transition-all cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile dropdown navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_SILK }}
                aria-label="Menu mobile"
                className="md:hidden bg-[#F9DCE2] px-5 py-4 shadow-[0_12px_26px_rgba(75,53,49,0.09)]"
              >
                <div className="flex flex-col gap-1.5">
                  {NAV_ITEMS.map((item) => {
                    const active = route === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => navigate(item.route)}
                        aria-current={active ? 'page' : undefined}
                        className={`text-left text-[16px] font-medium min-h-[44px] px-4 rounded-2xl transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#4B3531] shadow-[0_2px_8px_rgba(75,53,49,0.055)]'
                            : 'text-[#6A4E48] hover:bg-white/60 hover:text-[#4B3531]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <a
                    href={BAKERY_CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-1 inline-flex items-center gap-2 text-[15px] font-medium text-[#4B3531] min-h-[44px] px-4 rounded-2xl hover:bg-white/60 transition-colors"
                  >
                    <Instagram className="w-4.5 h-4.5" strokeWidth={1.8} />
                    <span>{BAKERY_CONTACT.instagramHandle}</span>
                  </a>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* ================= MAIN SEPARATE PAGES ================= */}
        <main className="flex-1 flex flex-col overflow-x-clip">
          <AnimatePresence mode="wait">
            {/* ---------- PAGINA 1: HOME ---------- */}
            {route === 'home' && (
              <motion.div
                key="page-home"
                initial={PAGE_TRANSITION.initial}
                animate={PAGE_TRANSITION.animate}
                exit={PAGE_TRANSITION.exit}
                className="flex-1 flex flex-col"
              >
                {/* 1. Hero — flat #FCF3EA, generous breathing room, vertical cake over offset flat blush shape */}
                <section className="w-full py-10 sm:py-14 lg:py-20 bg-[#FCF3EA]">
                  <div className="max-w-6xl mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                      {/* Left copy */}
                      <motion.div
                        variants={STAGGER_CONTAINER}
                        initial="hidden"
                        animate="visible"
                        className="lg:col-span-6 space-y-6 order-2 lg:order-1"
                      >
                        <motion.p
                          variants={REVEAL_ITEM}
                          className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E6F68]"
                        >
                          Il laboratorio · Campogalliano (MO)
                        </motion.p>

                        <motion.h1
                          variants={REVEAL_ITEM}
                          className="font-display text-[2.3rem] sm:text-[3.2rem] lg:text-[3.6rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#4B3531]"
                        >
                          Count the memories,
                          <br />{' '}
                          <span className="italic font-normal text-[#A95468] whitespace-nowrap">
                            not the calories.
                          </span>
                        </motion.h1>

                        <motion.p
                          variants={REVEAL_ITEM}
                          className="text-[16.5px] sm:text-[18px] text-[#7A6059] leading-relaxed max-w-[56ch]"
                        >
                          Torte artigianali su misura, fatte a mano con cura da Martina per ogni tua festa.
                        </motion.p>

                        <motion.div
                          variants={REVEAL_ITEM}
                          className="pt-2 flex flex-wrap items-center gap-6"
                        >
                          <button
                            type="button"
                            onClick={() => navigate('menu')}
                            className="btn-artisan inline-flex items-center justify-center rounded-full font-medium text-[15.5px] px-8 py-3.5 whitespace-nowrap min-h-[52px] cursor-pointer"
                          >
                            Crea la tua torta
                          </button>

                          <button
                            type="button"
                            onClick={() => navigate('chi-sono')}
                            className="text-[15px] font-medium text-[#4B3531] hover:text-[#A95468] active:scale-[0.98] underline underline-offset-4 decoration-[#D98C9E] transition-all cursor-pointer min-h-[44px] py-2"
                          >
                            Scopri chi sono
                          </button>
                        </motion.div>
                      </motion.div>

                      {/* Right vertical cake photography layered on flat offset blush pastel shape */}
                      <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
                        <div className="relative w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[420px] pb-4 pr-4 sm:pb-5 sm:pr-5">
                          {/* Flat solid pastel blush backing offset behind photo — zero gradient, zero border */}
                          <div
                            aria-hidden="true"
                            className="absolute top-4 left-4 sm:top-5 sm:left-5 right-0 bottom-0 rounded-[32px] bg-[#F9DCE2]"
                          />
                          <motion.div
                            variants={CLIP_REVEAL}
                            initial="hidden"
                            animate="visible"
                            className="relative"
                          >
                            <div className="rounded-[32px] overflow-hidden shadow-[0_14px_34px_rgba(75,53,49,0.09)] bg-[#F8E9DC] aspect-[4/5]">
                              <img
                                src={BAKERY_MEDIA.heroCake}
                                alt={BAKERY_MEDIA.heroCakeAlt}
                                className="w-full h-full object-cover object-center"
                              />
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. Prominent Google Reviews infinite marquee moving continuously to the RIGHT */}
                <ReviewsMarquee />

                {/* 3. Full-width original pastel mint quote band (#D9EDE2, zero borders) */}
                <section className="w-full bg-[#D9EDE2] py-14 sm:py-16 px-5 sm:px-6 text-center">
                  <div className="max-w-3xl mx-auto">
                    <p className="font-display text-2xl sm:text-[2rem] italic font-normal text-[#4B3531]">
                      Cake today, squat tomorrow.
                    </p>
                    <p className="mt-2.5 text-[15.5px] sm:text-[16.5px] text-[#4B3531]/90 leading-relaxed">
                      Prima pensa a festeggiare con una torta speciale, alla linea ci si pensa il giorno dopo.
                    </p>
                  </div>
                </section>

                {/* 4. Minimal warm closing CTA to the configurator */}
                <section className="w-full bg-[#FCF3EA] py-16 sm:py-20 px-5 sm:px-8 text-center">
                  <div className="max-w-xl mx-auto space-y-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E6F68]">
                      Su misura per te
                    </p>
                    <h2 className="font-display text-2xl sm:text-[2.1rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#4B3531]">
                      Hai già in mente la <span className="italic">tua torta</span>?
                    </h2>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => navigate('menu')}
                        className="btn-artisan inline-flex items-center justify-center rounded-full font-medium text-[15.5px] px-8 py-3.5 whitespace-nowrap min-h-[52px] cursor-pointer"
                      >
                        Inizia a comporla
                      </button>
                    </div>
                  </div>
                </section>
              </motion.div>
            )}

            {/* ---------- PAGINA 2: MENÙ CONFIGURATORE ---------- */}
            {route === 'menu' && (
              <motion.div
                key="page-menu"
                initial={PAGE_TRANSITION.initial}
                animate={PAGE_TRANSITION.animate}
                exit={PAGE_TRANSITION.exit}
                className="flex-1 bg-[#FCF3EA]"
              >
                <CakeConfigurator
                  selection={cakeSelection}
                  onChange={setCakeSelection}
                />
              </motion.div>
            )}

            {/* ---------- PAGINA 3: CHI SONO ---------- */}
            {route === 'chi-sono' && (
              <motion.div
                key="page-chi-sono"
                initial={PAGE_TRANSITION.initial}
                animate={PAGE_TRANSITION.animate}
                exit={PAGE_TRANSITION.exit}
                className="flex-1 flex flex-col justify-between bg-[#FCF3EA]"
              >
                <section className="flex-1 flex items-center py-12 sm:py-16 lg:py-20">
                  <div className="max-w-6xl w-full mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                      <motion.div
                        variants={CLIP_REVEAL}
                        initial="hidden"
                        animate="visible"
                        className="lg:col-span-5"
                      >
                        <div className="relative max-w-[380px] sm:max-w-[400px] mx-auto lg:mx-0 pb-4 pr-4">
                          <div
                            aria-hidden="true"
                            className="absolute top-4 left-4 right-0 bottom-0 rounded-[32px] bg-[#F9DCE2]"
                          />
                          <div className="relative rounded-[32px] overflow-hidden shadow-[0_12px_30px_rgba(75,53,49,0.08)] bg-[#F8E9DC] aspect-[4/5]">
                            <img
                              src={BAKERY_MEDIA.martinaPortrait}
                              alt={BAKERY_MEDIA.martinaPortraitAlt}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        variants={STAGGER_CONTAINER}
                        initial="hidden"
                        animate="visible"
                        className="lg:col-span-7 space-y-5"
                      >
                        <motion.p
                          variants={REVEAL_ITEM}
                          className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E6F68]"
                        >
                          Chi sono
                        </motion.p>

                        <motion.h1
                          variants={REVEAL_ITEM}
                          className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-normal text-[#4B3531] leading-[1.08] tracking-[-0.02em]"
                        >
                          Ciao, sono <span className="italic">Martina</span>
                        </motion.h1>

                        <motion.div
                          variants={REVEAL_ITEM}
                          className="space-y-3.5 text-[16px] sm:text-[17px] text-[#5B423D] leading-relaxed max-w-[56ch]"
                        >
                          <p>
                            L&apos;{BAKERY_CONTACT.foundedDate} è nata MC Cake Design Lab, la mia Impresa Alimentare Domestica (IAD): preparo a mano torte personalizzate e dolcetti abbinati nel mio laboratorio di casa.
                          </p>
                          <p>
                            Ogni torta è pensata su misura intorno alla vostra festa, mettendo insieme gusto, tecnica e semplicità.
                          </p>
                        </motion.div>

                        <motion.p
                          variants={REVEAL_ITEM}
                          className="font-display italic text-[20px] sm:text-[22px] text-[#A95468] pt-1"
                        >
                          Io penso alla torta, tu spegni le candeline!
                        </motion.p>

                        <motion.div
                          variants={REVEAL_ITEM}
                          className="pt-4 rounded-[24px] bg-white px-5 py-4 shadow-[0_8px_28px_rgba(75,53,49,0.055)] max-w-[56ch]"
                        >
                          <p className="text-[14.5px] text-[#7A6059] leading-relaxed">
                            <span className="font-semibold text-[#4B3531] tabular-nums">
                              {BAKERY_CONTACT.ratingSummary}
                            </span>{' '}
                            — &ldquo;{BAKERY_CONTACT.reviewQuote}&rdquo;
                          </p>
                        </motion.div>

                        <motion.div variants={REVEAL_ITEM} className="pt-2">
                          <button
                            type="button"
                            onClick={() => navigate('menu')}
                            className="btn-artisan inline-flex items-center justify-center rounded-full font-medium text-[15px] px-7 py-3.5 min-h-[52px] cursor-pointer"
                          >
                            Crea la tua torta
                          </button>
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                </section>

                <section className="w-full bg-[#D9EDE2] py-12 px-5 sm:px-6 text-center">
                  <div className="max-w-3xl mx-auto">
                    <p className="font-display text-xl sm:text-2xl italic font-normal text-[#4B3531]">
                      Cake today, squat tomorrow.
                    </p>
                    <p className="mt-1.5 text-[14.5px] sm:text-[15px] text-[#4B3531]/90">
                      Prima pensa a festeggiare con una torta speciale, alla linea ci si pensa il giorno dopo.
                    </p>
                  </div>
                </section>
              </motion.div>
            )}

            {/* ---------- PAGINA 4: CONTATTI ---------- */}
            {route === 'contatti' && (
              <motion.div
                key="page-contatti"
                initial={PAGE_TRANSITION.initial}
                animate={PAGE_TRANSITION.animate}
                exit={PAGE_TRANSITION.exit}
                className="flex-1 flex items-center py-12 sm:py-16 lg:py-20 bg-[#FCF3EA]"
              >
                <div className="max-w-6xl w-full mx-auto px-5 sm:px-8">
                  <div className="rounded-[32px] bg-white shadow-[0_8px_28px_rgba(75,53,49,0.055)] p-6 sm:p-10 lg:p-12">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                      <motion.div
                        variants={STAGGER_CONTAINER}
                        initial="hidden"
                        animate="visible"
                        className="lg:col-span-5 space-y-6"
                      >
                        <motion.div variants={REVEAL_ITEM}>
                          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E6F68] mb-2.5">
                            Dove trovarci
                          </p>
                          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-normal text-[#4B3531] leading-[1.08] tracking-[-0.02em]">
                            Contatti
                          </h1>
                          <p className="mt-2.5 text-[15.5px] text-[#7A6059] leading-relaxed max-w-[56ch]">
                            Scrivimi per verificare la disponibilità per la tua data o fissare il ritiro a Campogalliano.
                          </p>
                        </motion.div>

                        <motion.ul variants={REVEAL_ITEM} className="space-y-3.5">
                          <li>
                            <a
                              href={BAKERY_CONTACT.mapsExternalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-start gap-3 text-[15.5px] text-[#4B3531] hover:text-[#A95468] transition-colors min-h-[44px] py-1"
                            >
                              <MapPin
                                className="w-5 h-5 text-[#D98C9E] shrink-0 mt-0.5"
                                strokeWidth={1.8}
                              />
                              <span>{BAKERY_CONTACT.address}</span>
                            </a>
                          </li>
                          <li>
                            <a
                              href={`tel:+${BAKERY_CONTACT.whatsappNumber}`}
                              className="group inline-flex items-center gap-3 text-[15.5px] text-[#4B3531] hover:text-[#A95468] transition-colors tabular-nums min-h-[44px]"
                            >
                              <Phone
                                className="w-5 h-5 text-[#D98C9E] shrink-0"
                                strokeWidth={1.8}
                              />
                              <span>{BAKERY_CONTACT.phoneDisplay}</span>
                            </a>
                          </li>
                          <li>
                            <a
                              href={`mailto:${BAKERY_CONTACT.email}`}
                              className="group inline-flex items-center gap-3 text-[15.5px] text-[#4B3531] hover:text-[#A95468] transition-colors break-all min-h-[44px]"
                            >
                              <Mail
                                className="w-5 h-5 text-[#D98C9E] shrink-0"
                                strokeWidth={1.8}
                              />
                              <span>{BAKERY_CONTACT.email}</span>
                            </a>
                          </li>
                          <li>
                            <a
                              href={BAKERY_CONTACT.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-center gap-3 text-[15.5px] text-[#4B3531] hover:text-[#A95468] transition-colors min-h-[44px]"
                            >
                              <Instagram
                                className="w-5 h-5 text-[#D98C9E] shrink-0"
                                strokeWidth={1.8}
                              />
                              <span>Instagram {BAKERY_CONTACT.instagramHandle}</span>
                            </a>
                          </li>
                        </motion.ul>

                        <motion.div variants={REVEAL_ITEM} className="pt-1">
                          <a
                            href={`https://wa.me/${BAKERY_CONTACT.whatsappNumber}?text=${encodeURIComponent(
                              'Ciao Martina! Vorrei informazioni per una torta su misura.'
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-artisan inline-flex items-center justify-center gap-2.5 rounded-full font-medium text-[15px] px-7 py-3.5 min-h-[50px] whitespace-nowrap"
                          >
                            <MessageCircle className="w-4.5 h-4.5 shrink-0" strokeWidth={2} />
                            <span>Scrivimi su WhatsApp</span>
                          </a>
                        </motion.div>
                      </motion.div>

                      <motion.div
                        variants={CLIP_REVEAL}
                        initial="hidden"
                        animate="visible"
                        className="lg:col-span-7"
                      >
                        <div className="rounded-[26px] overflow-hidden shadow-[0_8px_28px_rgba(75,53,49,0.055)] bg-[#F8E9DC] h-[300px] sm:h-[380px]">
                          <iframe
                            title="Mappa di Campogalliano — MC Cake Design Lab"
                            src={BAKERY_CONTACT.mapsEmbedUrl}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="w-full h-full border-0"
                            allowFullScreen
                          />
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ================= FOOTER (flat biscuit cream #F8E9DC, zero border) ================= */}
        <footer className="bg-[#F8E9DC] py-6 px-5 sm:px-6 text-center">
          <p className="text-[13.5px] text-[#7A6059]">
            © 2026 {BAKERY_CONTACT.brandName} · Campogalliano (MO)
          </p>
        </footer>

        {/* ================= PERSISTENT PORTALED CHATBOT "CHATTÌAMO!" ================= */}
        <ChatWidget selection={cakeSelection} />
      </div>
    </MotionConfig>
  );
}
