import styles from "./Badge.module.css";

type Kind = "chef" | "best" | "popular";

const LABEL: Record<Kind, string> = {
  chef: "Chef’s pick",
  best: "Best seller",
  popular: "Popular",
};

const ICON: Record<Kind, React.ReactNode> = {
  // chef hat
  chef: <path d="M7 3a3.5 3.5 0 0 0-1 6.86V13h8V9.86A3.5 3.5 0 0 0 13 3a3.5 3.5 0 0 0-3-1.5A3.5 3.5 0 0 0 7 3Zm-1 11v2h8v-2H6Z" />,
  // flame
  best: <path d="M10 1.5s.5 3-1.5 5C6.8 8.2 5 9.6 5 12.2A5 5 0 0 0 10 17a5 5 0 0 0 5-4.800c0-2-1-3.200-2-4.200-.3 1-.8 1.600-1.500 1.800C11.800 7 11.500 3.500 10 1.500Z" />,
  // heart
  popular: <path d="M10 17s-7-4.300-7-9.200A3.800 3.800 0 0 1 10 5.700 3.800 3.800 0 0 1 17 7.800C17 12.700 10 17 10 17Z" />,
};

export default function Badge({ kind }: { kind: Kind }) {
  return (
    <span className={`${styles.badge} ${styles[kind]}`}>
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{ICON[kind]}</svg>
      {LABEL[kind]}
    </span>
  );
}
