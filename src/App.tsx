import { TripStatusCard } from './components/TripStatusCard/TripStatusCard';
import styles from './App.module.css';

export default function App() {
  return (
    <main className={styles.page}>
      {/* Dev only */}
      <DevScenarioSwitcher />
      <TripStatusCard tripId="trip_8821" />
    </main>
  );
}

// Dev only
function DevScenarioSwitcher() {
  return (
    <nav className={styles.devBar} aria-label="Dev scenario switcher">
      <span className={styles.devLabel}>Dev</span>
      <a href="?scenario=filling">Filling</a>
      <a href="?scenario=forming">Forming</a>
      <a href="?scenario=full">Full</a>
      <a href="?scenario=filling&fail=1">Submit fails</a>
    </nav>
  );
}
