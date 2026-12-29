import type { CSSProperties } from 'react';

export type BrandLogoVariant = 'crest' | 'monogram';
export type BrandLogoTone = 'ink' | 'editorial' | 'vibrant' | 'light' | 'monochrome';

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  tone?: BrandLogoTone;
  className?: string;
  label?: string;
}

const TONE_BACKGROUND: Record<BrandLogoTone, string> = {
  ink: '#0D0D0F',
  editorial: '#0D0D0F',
  vibrant: '#FF5500',
  light: '#FFFFFF',
  monochrome: 'currentColor',
};

/**
 * Logo oficial de Thata & Vini (20.08.27) usando literalmente a arte original
 * extraída com fundo 100% transparente (logo-crest.png e logo-monogram.png),
 * adaptada via CSS mask-image para harmonizar com qualquer superfície e cor do site.
 */
export function BrandLogo({
  variant = 'crest',
  tone = 'ink',
  className = 'h-16 w-16',
  label = 'Logo oficial Thata & Vini — 20.08.27',
}: BrandLogoProps) {
  const baseUrl = import.meta.env.BASE_URL;
  const assetPath =
    variant === 'crest'
      ? `${baseUrl}images/logo-crest.png`
      : `${baseUrl}images/logo-monogram.png`;

  const maskStyle: CSSProperties = {
    background: TONE_BACKGROUND[tone],
    maskImage: `url("${assetPath}")`,
    WebkitMaskImage: `url("${assetPath}")`,
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
  };

  return (
    <span
      role="img"
      aria-label={label}
      style={maskStyle}
      className={`inline-block shrink-0 select-none ${className}`}
    />
  );
}
