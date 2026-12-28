import { useState } from 'react';

interface IngredientImageProps {
  src: string;
  alt: string;
  fallbackColor: string;
  fallbackAccent?: string;
  className?: string;
}

export function IngredientImage({
  src,
  alt,
  fallbackColor,
  fallbackAccent = '#EEDAD1',
  className = '',
}: IngredientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 28%, ${fallbackAccent}, ${fallbackColor} 78%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-28"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.7) 1.2px, transparent 1.2px), radial-gradient(rgba(70,48,44,0.18) 1px, transparent 1px)',
            backgroundSize: '8px 8px',
            backgroundPosition: '0 0, 4px 4px',
          }}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover object-center ${className}`}
    />
  );
}
