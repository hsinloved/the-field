/** Hairline SVG icons, 1px stroke to match the thin typographic voice. Decorative by default. */
interface IconProps {
  size?: number;
  className?: string;
}

export function CloseIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" className={className}>
      <path d="M3 3l12 12M15 3L3 15" />
    </svg>
  );
}

export function SlidersIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" className={className}>
      <path d="M1 4h9M13 4h2M1 12h3M7 12h8" />
      <path d="M10 2v4M4 10v4" />
    </svg>
  );
}
