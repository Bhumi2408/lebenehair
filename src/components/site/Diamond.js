/** Small faceted diamond glyph used on LeBene buttons. */
export default function Diamond({ className = "h-4 w-2.5" }) {
  return (
    <svg viewBox="0 0 10 16" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5 0 10 8.1 5 11 0 8.1Z" />
      <path d="M5 12 10 9.2 5 16 0 9.2Z" />
    </svg>
  );
}
