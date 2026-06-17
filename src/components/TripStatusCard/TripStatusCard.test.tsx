import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../mocks/server';
import { scenarios } from '../../mocks/scenarios';
import { TripStatusCard } from './TripStatusCard';

describe('TripStatusCard', () => {
  it('shows the loading state on mount', () => {
    render(<TripStatusCard tripId="trip_8821" />);
    expect(screen.getByRole('status', { name: /loading trip details/i })).toBeInTheDocument();
  });

  it('renders the card content and the form after a successful fetch', async () => {
    render(<TripStatusCard tripId="trip_8821" />);

    expect(await screen.findByText('London to Nice')).toBeInTheDocument();
    expect(screen.getByText('14 August 2026')).toBeInTheDocument();
    expect(screen.getByText('4 of 6 spaces taken')).toBeInTheDocument();
    expect(screen.getByText('Founder')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register interest/i })).toBeInTheDocument();
    expect(screen.queryByText(/this trip is now full/i)).not.toBeInTheDocument();
  });

  it('renders the full state without a form when status is full', async () => {
    server.use(
      http.get('/api/trip/:id', () => HttpResponse.json(scenarios.full)),
    );

    render(<TripStatusCard tripId="trip_8821" />);

    expect(await screen.findByText(/this trip is now full/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /register interest/i })).not.toBeInTheDocument();
  });

  it('renders an error message and retry button on fetch failure', async () => {
    server.use(
      http.get('/api/trip/:id', () => HttpResponse.json({}, { status: 500 })),
    );

    render(<TripStatusCard tripId="trip_8821" />);

    expect(await screen.findByText(/couldn't load this trip/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('re-triggers the fetch when retry is clicked', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('/api/trip/:id', () => HttpResponse.json({}, { status: 500 })),
    );

    render(<TripStatusCard tripId="trip_8821" />);
    await screen.findByRole('button', { name: /try again/i });

    // Restore the default handler so the retry succeeds.
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: /try again/i }));

    // Back to loading, then the real content resolves.
    expect(screen.getByRole('status', { name: /loading trip details/i })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText('London to Nice')).toBeInTheDocument(),
    );
  });
});
