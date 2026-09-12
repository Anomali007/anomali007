/** The three-eyed mark, recovered from the archived design. Decorative. */
export function AnomaliMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 64"
      className={`anomali-mark ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M 10 30 Q 50 -10 90 30 Q 50 70 10 30 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="30" r="5.5" fill="currentColor" />
      <circle cx="50" cy="30" r="7" fill="currentColor" />
      <circle cx="70" cy="30" r="5.5" fill="currentColor" />
      <line x1="50" y1="50" x2="50" y2="61" stroke="currentColor" strokeWidth="5" />
      <line x1="43" y1="61" x2="57" y2="61" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}
