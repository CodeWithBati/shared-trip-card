import styles from '../TripStatusCard.module.css';

export function LoadingState() {
  return (
    <div role="status" aria-label="Loading trip details" className={styles.loading}>
      <span className={styles.loadingLineWide} />
      <span className={styles.loadingLine} />
      <span className={styles.loadingLineShort} />
    </div>
  );
}
