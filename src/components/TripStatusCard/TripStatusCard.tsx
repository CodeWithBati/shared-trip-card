import { useCallback, useEffect, useState } from 'react';
import { fetchTrip } from '../../api/tripApi';
import type { Trip } from '../../types/trip';
import { ErrorState } from './states/ErrorState';
import { FullState } from './states/FullState';
import { LoadedContent } from './states/LoadedContent';
import { LoadingState } from './states/LoadingState';
import { InterestForm } from './InterestForm/InterestForm';
import styles from './TripStatusCard.module.css';

interface TripStatusCardProps {
  tripId: string;
}

type FetchState =
  | { status: 'loading' }
  | { status: 'success'; trip: Trip }
  | { status: 'error'; message: string };

export function TripStatusCard({ tripId }: TripStatusCardProps) {
  const [fetchState, setFetchState] = useState<FetchState>({ status: 'loading' });
  const [registered, setRegistered] = useState(false);

  const load = useCallback(async () => {
    setFetchState({ status: 'loading' });
    setRegistered(false);
    try {
      const trip = await fetchTrip(tripId);
      setFetchState({ status: 'success', trip });
    } catch {
      setFetchState({
        status: 'error',
        message: "Couldn't load this trip.",
      });
    }
  }, [tripId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className={styles.card} aria-busy={fetchState.status === 'loading'}>
      {fetchState.status === 'loading' && <LoadingState />}

      {fetchState.status === 'error' && (
        <ErrorState message={fetchState.message} onRetry={load} />
      )}

      {fetchState.status === 'success' && (
        <>
          <LoadedContent trip={fetchState.trip} />
          {fetchState.trip.status === 'full' ? (
            <FullState />
          ) : registered ? (
            <p className={styles.success} role="status">
              You're on the list. We'll be in touch.
            </p>
          ) : (
            <InterestForm
              tripId={fetchState.trip.id}
              onSuccess={() => setRegistered(true)}
            />
          )}
        </>
      )}
    </section>
  );
}
