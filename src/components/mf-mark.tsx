/** Two-unit strokes on a 16px grid. The second stem of M also carries F. */
export function MFMark({ className = "", size = 32 }: { className?: string; size?: number }) {
  return (
    <svg
      className={`mf-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d="M0 14V2h2l3.5 4L9 2h7v2h-5v3h4v2h-4v5H9V5L5.5 9 2 5v9Z" />
    </svg>
  );
}
