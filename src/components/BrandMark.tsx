import { LOGO_URL } from '../data/bakeryData';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex w-10 h-10 rounded-full overflow-hidden shrink-0 ${className}`}
    >
      <img
        src={LOGO_URL}
        alt="Logo MC Cake Design Lab"
        className="w-full h-full object-cover scale-[1.06]"
      />
    </span>
  );
}
