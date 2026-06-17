import type { InterestPayload, Trip } from '../types/trip';

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function fetchTrip(id: string): Promise<Trip> {
  const res = await fetch(`/api/trip/${id}`);
  if (!res.ok) {
    throw new ApiError('Failed to load trip', res.status);
  }
  return res.json() as Promise<Trip>;
}

export async function registerInterest(payload: InterestPayload): Promise<void> {
  const res = await fetch('/api/interest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new ApiError('Failed to register interest', res.status);
  }
  const data = (await res.json()) as { ok: boolean };
  if (!data.ok) {
    throw new ApiError('Registration was rejected by the server');
  }
}
