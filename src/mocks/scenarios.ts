import type { Trip } from '../types/trip';

const BASE_TRIP: Trip = {
  id: 'trip_8821',
  route: 'London to Nice',
  date: '2026-08-14',
  status: 'filling',
  spacesTotal: 6,
  spacesTaken: 4,
  members: [
    { label: 'Founder' },
    { label: 'Member 1' },
    { label: 'Member 2' },
    { label: 'Member 3' },
  ],
};

export const scenarios: Record<string, Trip> = {
  filling: BASE_TRIP,
  forming: { ...BASE_TRIP, status: 'forming', spacesTaken: 1 },
  full: { ...BASE_TRIP, status: 'full', spacesTaken: 6 },
};

export function getScenario(): Trip {
  const key =
    new URLSearchParams(window.location.search).get('scenario') ?? 'filling';
  return scenarios[key] ?? scenarios.filling;
}
