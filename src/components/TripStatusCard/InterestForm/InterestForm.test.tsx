import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '../../../mocks/server';
import { InterestForm } from './InterestForm';

async function fillValidFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), 'Jane Smith');
  await user.type(screen.getByLabelText(/email address/i), 'jane@example.com');
}

describe('InterestForm', () => {
  it('renders enabled fields and submit button in the idle state', () => {
    render(<InterestForm tripId="trip_8821" onSuccess={() => {}} />);

    expect(screen.getByLabelText(/full name/i)).toBeEnabled();
    expect(screen.getByLabelText(/email address/i)).toBeEnabled();
    expect(screen.getByRole('button', { name: /register interest/i })).toBeEnabled();
  });

  it('shows field errors for empty fields and an invalid email on submit', async () => {
    const user = userEvent.setup();
    render(<InterestForm tripId="trip_8821" onSuccess={() => {}} />);

    await user.click(screen.getByRole('button', { name: /register interest/i }));
    expect(screen.getByText(/please enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your email address/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /register interest/i }));
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
  });

  it('disables the button and locks inputs while submitting', async () => {
    const user = userEvent.setup();
    render(<InterestForm tripId="trip_8821" onSuccess={() => {}} />);

    await fillValidFields(user);
    await user.click(screen.getByRole('button', { name: /register interest/i }));

    const button = screen.getByRole('button', { name: /submitting/i });
    expect(button).toBeDisabled();
    expect(screen.getByLabelText(/full name/i)).toBeDisabled();
    expect(screen.getByLabelText(/email address/i)).toBeDisabled();
  });

  it('only fires one request when submitted twice rapidly', async () => {
    const user = userEvent.setup();
    const handler = vi.fn(() => HttpResponse.json({ ok: true }));
    server.use(http.post('/api/interest', handler));

    render(<InterestForm tripId="trip_8821" onSuccess={() => {}} />);
    await fillValidFields(user);

    const button = screen.getByRole('button', { name: /register interest/i });
    // Fire two clicks back-to-back; the button disables on the first.
    await user.click(button);
    await user.click(button);

    await waitFor(() => expect(handler).toHaveBeenCalledTimes(1));
  });

  it('replaces the form with a success message on { ok: true }', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    render(<InterestForm tripId="trip_8821" onSuccess={onSuccess} />);

    await fillValidFields(user);
    await user.click(screen.getByRole('button', { name: /register interest/i }));

    expect(await screen.findByText(/you're on the list/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('shows an inline error and a retry button on POST failure', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/interest', () => HttpResponse.json({ ok: false }, { status: 500 })),
    );

    render(<InterestForm tripId="trip_8821" onSuccess={() => {}} />);
    await fillValidFields(user);
    await user.click(screen.getByRole('button', { name: /register interest/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't register your interest/i);
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeEnabled();
  });

  it('clears the error and re-enables submission after retry', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/interest', () => HttpResponse.json({ ok: false }, { status: 500 })),
    );

    render(<InterestForm tripId="trip_8821" onSuccess={() => {}} />);
    await fillValidFields(user);
    await user.click(screen.getByRole('button', { name: /register interest/i }));

    await screen.findByRole('alert');
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register interest/i })).toBeEnabled();
  });
});
