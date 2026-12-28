import { GOOGLE_REVIEWS } from '../data/bakeryData';

function GoogleGMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-6 h-6 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GoldStars({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-0.5 text-[#E6AC30]" aria-label="5 stelle su 5">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.447a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.366-2.447a1 1 0 00-1.176 0l-3.366 2.447c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewGroup({ hiddenDuplicate = false }: { hiddenDuplicate?: boolean }) {
  return (
    <div
      className="flex items-stretch gap-6 pr-6 shrink-0"
      aria-hidden={hiddenDuplicate ? true : undefined}
    >
      {GOOGLE_REVIEWS.map((text, idx) => (
        <article
          key={`${hiddenDuplicate ? 'b' : 'a'}-${idx}`}
          className="w-[310px] sm:w-[350px] shrink-0 rounded-[24px] bg-white p-6 sm:p-7 shadow-[0_8px_28px_rgba(75,53,49,0.055)] flex flex-col justify-start gap-4"
        >
          <GoldStars size="sm" />
          <p className="text-[15px] sm:text-[15.5px] leading-relaxed text-[#4B3531]">
            &ldquo;{text}&rdquo;
          </p>
        </article>
      ))}
    </div>
  );
}

export function ReviewsMarquee() {
  return (
    <section
      aria-label="Recensioni dei clienti su Google"
      className="w-full py-16 sm:py-20 bg-[#F8E9DC]"
    >
      {/* Minimal centered Google rating header */}
      <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center mb-8 sm:mb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E6F68] mb-3">
          Dicono di noi
        </p>
        <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
          <GoogleGMark />
          <span className="font-display text-4xl sm:text-[2.75rem] font-normal text-[#4B3531] leading-none tracking-[-0.02em] tabular-nums">
            4,8
          </span>
          <GoldStars size="md" />
        </div>
        <p className="mt-2.5 text-[15px] text-[#7A6059]">
          su Google · 18 recensioni
        </p>
      </div>

      {/* Seamless infinite rightward marquee (zero scrollbars, py-6 preserves soft shadows) */}
      <div className="mc-marquee-viewport w-full overflow-hidden py-6">
        <div className="mc-marquee-track">
          <ReviewGroup />
          <ReviewGroup hiddenDuplicate />
        </div>
      </div>
    </section>
  );
}
