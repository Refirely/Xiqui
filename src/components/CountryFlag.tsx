import React from 'react';
import * as Flags from 'country-flag-icons/react/3x2';

interface CountryFlagProps {
  /** Flag emoji string (e.g. "🇵🇹", "🇨🇳", "🇮🇳") or ISO 2-letter code */
  flag: string;
  /** Accessible country name */
  name?: string;
  /** Visual size preset */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/**
 * Converts a Unicode Regional Indicator flag emoji (e.g. "🇵🇹") into an uppercase ISO 3166-1 alpha-2 code (e.g. "PT")
 */
export function flagEmojiToIso2(flag: string): string {
  if (!flag) return '';
  const trimmed = flag.trim();
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const codePoints = Array.from(trimmed).map((c) => c.codePointAt(0) || 0);
  if (
    codePoints.length >= 2 &&
    codePoints[0] >= 0x1f1e6 &&
    codePoints[0] <= 0x1f1ff &&
    codePoints[1] >= 0x1f1e6 &&
    codePoints[1] <= 0x1f1ff
  ) {
    const first = String.fromCharCode(codePoints[0] - 0x1f1e6 + 65);
    const second = String.fromCharCode(codePoints[1] - 0x1f1e6 + 65);
    return `${first}${second}`;
  }
  return '';
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps['size']>, string> = {
  xs: 'w-4 h-3 rounded-[2px]',
  sm: 'w-5 h-3.5 rounded-[3px]',
  md: 'w-6 h-4 rounded-[4px]',
  lg: 'w-8 h-5.5 rounded-[5px]',
  xl: 'w-11 h-7.5 rounded-[6px]',
};

/**
 * Renders a crisp bundled vector SVG flag image across Windows, macOS, iPhone, and iPad
 * so Windows computers never fall back to 2-letter regional indicator text (e.g. "PT").
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  flag,
  name,
  size = 'md',
  className = '',
}) => {
  const iso2 = flagEmojiToIso2(flag);
  const FlagSvgComponent = iso2
    ? (Flags as Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>>)[iso2]
    : undefined;

  if (FlagSvgComponent) {
    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden border border-black/15 shadow-2xs shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
        title={name || iso2}
        role="img"
        aria-label={name ? `${name} Flag` : `${iso2} Flag`}
      >
        <FlagSvgComponent className="w-full h-full object-cover block" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      role="img"
      aria-label={name || flag}
    >
      {flag}
    </span>
  );
};
