import {
  Award,
  Crown,
  Gem,
  Heart,
  Leaf,
  Palette,
  Ruler,
  Scissors,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Truck,
  WandSparkles,
} from "lucide-react";

/* Hand-drawn hair themed line icons (48×48) */
const HAIR = {
  "long-hair": (
    <>
      <circle cx="24" cy="15" r="7" />
      <path d="M17 15c0-6 3-10 7-10s7 4 7 10v8c0 7 2 13 5 19M17 15v8c0 7-2 13-5 19" />
      <path d="M16 43c1.5-6 4.5-9 8-9s6.5 3 8 9" />
    </>
  ),
  volume: (
    <>
      <path d="M13 23c-4-2-4-8 0-10 0-5 5-8 10-6 3-3 9-2 11 2 4 1 6 6 3 9 2 3 0 7-3 8" />
      <circle cx="24" cy="24" r="7.5" />
      <path d="M14 44c1.5-6 5-9 10-9s8.5 3 10 9" />
      <path d="M41 4v6M38 7h6" />
      <path d="M8 33v4M6 35h4" />
    </>
  ),
  style: (
    <>
      <rect x="12" y="4" width="24" height="6" rx="1.5" />
      <path d="M15 10v4M19 10v4M23 10v4M27 10v4M31 10v4" />
      <circle cx="24" cy="24" r="7" />
      <path d="M21 25.5c1.5 1.5 4.5 1.5 6 0" />
      <path d="M14 44c1.5-6 5-9 10-9s8.5 3 10 9" />
    </>
  ),
  natural: (
    <>
      <path d="M29 7c-8-2-16 4-16 13 0 5 2 8 2 12s-2 7-2 10" />
      <path d="M29 7c5 2 7 7 6 12-1 3-3 5-3 8s2 7 5 9" />
      <path d="M21 19c0 4 2 7 5 8" />
      <path d="M41 3l1.2 3.3L45.5 7.5l-3.3 1.2L41 12l-1.2-3.3-3.3-1.2 3.3-1.2z" />
      <path d="M8 36l.8 2.2 2.2.8-2.2.8L8 42l-.8-2.2-2.2-.8 2.2-.8z" />
    </>
  ),
};

export const FEATURE_ICONS = {
  ruler: Ruler,
  sparkles: Sparkles,
  wand: WandSparkles,
  leaf: Leaf,
  crown: Crown,
  gem: Gem,
  heart: Heart,
  scissors: Scissors,
  shield: ShieldCheck,
  smile: Smile,
  star: Star,
  truck: Truck,
  palette: Palette,
  award: Award,
};

export const ICON_NAMES = [...Object.keys(HAIR), ...Object.keys(FEATURE_ICONS)];

export default function FeatureIcon({ name, className = "h-7 w-7", strokeWidth = 1.6 }) {
  if (HAIR[name])
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        {HAIR[name]}
      </svg>
    );
  const Icon = FEATURE_ICONS[name] || Sparkles;
  return <Icon className={className} />;
}
