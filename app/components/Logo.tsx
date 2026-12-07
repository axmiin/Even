export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <rect x="9" y="9.5" width="14" height="3" rx="1.5" fill="var(--accent-ink)" />
      <rect x="9" y="14.5" width="10" height="3" rx="1.5" fill="var(--accent-ink)" />
      <rect x="9" y="19.5" width="14" height="3" rx="1.5" fill="var(--accent-ink)" />
    </svg>
  );
}

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <a
      href={href}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        color: "var(--ink)",
        textDecoration: "none",
        fontWeight: 700,
        fontSize: 18,
        letterSpacing: "-0.02em",
      }}
    >
      <LogoMark />
      Even
    </a>
  );
}
