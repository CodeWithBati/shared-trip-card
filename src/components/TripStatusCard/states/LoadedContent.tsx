import type { Trip } from '../../../types/trip';
import { formatTripDate } from '../../../utils/formatDate';
import styles from '../TripStatusCard.module.css';

const STATUS_LABEL: Record<Trip['status'], string> = {
  forming: 'Forming',
  filling: 'Filling',
  full: 'Full',
};

interface LoadedContentProps {
  trip: Trip;
}

export function LoadedContent({ trip }: LoadedContentProps) {
  return (
    <div className={styles.body}>
      <div className={styles.header}>
        <h2 className={styles.route}>{trip.route}</h2>
        <span className={styles.badge}>{STATUS_LABEL[trip.status]}</span>
      </div>

      <p className={styles.date}>{formatTripDate(trip.date)}</p>

      <p className={styles.spaces}>
        {trip.spacesTaken} of {trip.spacesTotal} spaces taken
      </p>

      <ul className={styles.members} aria-label="Current members">
        {trip.members.map((member, i) => (
          <li key={i} className={styles.chip}>
            {member.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
