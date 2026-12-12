/** Simple tooth icon (Lucide has none). Inherits text color and size via className. */
export function ToothIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 5.5c-1.6-1.3-3.4-2-5-1.6C4.6 4.5 3.5 6.8 4 9.6c.4 2.2 1.3 3.6 1.7 5.6.5 2.6.9 5.3 2.4 5.3 1.6 0 1.6-3.2 2.2-4.8.3-.9.9-1.4 1.7-1.4s1.4.5 1.7 1.4c.6 1.6.6 4.8 2.2 4.8 1.5 0 1.9-2.7 2.4-5.3.4-2 1.3-3.4 1.7-5.6.5-2.8-.6-5.1-3-5.7-1.6-.4-3.4.3-5 1.6Z" />
    </svg>
  );
}
