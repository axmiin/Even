import styles from "./dashboard.module.css";

export default function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className={styles.container}>
      <div className={`card ${styles.empty}`}>
        <h1>{title}</h1>
        <p>{body}</p>
      </div>
    </div>
  );
}
