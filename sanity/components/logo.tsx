/** Studio logo: the website's tooth icon on a lime circle (same as the navbar logo). */
export function StudioLogo() {
  return (
    <span
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: 25,
        height: 25,
        borderRadius: "999px",
        background: "#D4F25A",
        color: "#0A1B3D",
      }}
    >
      <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5.5c-1.6-1.3-3.4-2-5-1.6C4.6 4.5 3.5 6.8 4 9.6c.4 2.2 1.3 3.6 1.7 5.6.5 2.6.9 5.3 2.4 5.3 1.6 0 1.6-3.2 2.2-4.8.3-.9.9-1.4 1.7-1.4s1.4.5 1.7 1.4c.6 1.6.6 4.8 2.2 4.8 1.5 0 1.9-2.7 2.4-5.3.4-2 1.3-3.4 1.7-5.6.5-2.8-.6-5.1-3-5.7-1.6-.4-3.4.3-5 1.6Z" />
      </svg>
    </span>
  );
}
