import styles from '../TripStatusCard.module.css';

export function FullState() {
  return (
    <p className={styles.fullMessage}>
      This trip is now full — all spaces have been taken.
    </p>
  );
}
