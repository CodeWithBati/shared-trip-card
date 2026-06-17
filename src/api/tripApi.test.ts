import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../mocks/server';
import { ApiError, fetchTrip, registerInterest } from './tripApi';

describe('fetchTrip', () => {
  it('returns the trip on a 2xx response', async () => {
    const trip = await fetchTrip('trip_8821');
    expect(trip.id).toBe('trip_8821');
    expect(trip.route).toBe('London to Nice');
  });

  it('throws an ApiError with the status on a non-2xx response', async () => {
    server.use(
      http.get('/api/trip/:id', () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await expect(fetchTrip('trip_8821')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
    });
  });
});

describe('registerInterest', () => {
  const payload = {
    tripId: 'trip_8821',
    fullName: 'Jane Smith',
    email: 'jane@example.com',
  };

  it('resolves on { ok: true }', async () => {
    await expect(registerInterest(payload)).resolves.toBeUndefined();
  });

  it('throws an ApiError on a non-2xx response', async () => {
    server.use(
      http.post('/api/interest', () =>
        HttpResponse.json({ ok: false }, { status: 500 }),
      ),
    );

    await expect(registerInterest(payload)).rejects.toBeInstanceOf(ApiError);
  });

  it('throws when the body is { ok: false } despite a 2xx status', async () => {
    server.use(
      http.post('/api/interest', () => HttpResponse.json({ ok: false })),
    );

    await expect(registerInterest(payload)).rejects.toThrow(
      'Registration was rejected by the server',
    );
  });
});
