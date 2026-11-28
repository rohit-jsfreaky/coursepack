/** The Coursepack mark: an open book with one page unlocked. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#2b3a8c" />
      <path d="M5 7.5c2.4-.8 4.7-.6 7 .8v10c-2.3-1.4-4.6-1.6-7-.8v-10z" fill="#ffffff" />
      <path d="M19 7.5c-2.4-.8-4.7-.6-7 .8v10c2.3-1.4 4.6-1.6 7-.8v-10z" fill="#b9e4c9" />
    </svg>
  );
}
