import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

const mockUseAuth = vi.fn();
const mockFetchEvents = vi.fn();
const mockBookEvent = vi.fn();

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('./events.service', () => ({
  fetchEvents: () => mockFetchEvents(),
  bookEvent: (...args: unknown[]) => mockBookEvent(...args),
}));

const sampleEvents = [
  {
    id: 'evt-1',
    code: 'EVT-01',
    title: 'Midnight Synthwave Live',
    description: null,
    venue: 'Indiranagar Arena, Bengaluru',
    category: 'Concert',
    eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    pricePaise: 149900,
    totalSeats: 100,
    availableSeats: 42,
  },
  {
    id: 'evt-2',
    code: 'EVT-02',
    title: 'Full-Stack TDD Summit 2026',
    description: null,
    venue: 'HICC Convention, Hyderabad',
    category: 'Conference',
    eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    pricePaise: 249900,
    totalSeats: 80,
    availableSeats: 18,
  },
];

describe('HomePage', () => {
  it('renders hero and live events when logged out', async () => {
    mockUseAuth.mockReturnValue({ user: null, token: null });
    mockFetchEvents.mockResolvedValueOnce(sampleEvents);

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /discover & book unforgettable live experiences/i })
    ).toBeInTheDocument();
    expect(await screen.findByText('Midnight Synthwave Live')).toBeInTheDocument();
  });

  it('hides hero banner when user is logged in and filters by search', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: '1', name: 'Alice', email: 'alice@example.com', role: 'USER' },
      token: 'jwt-token',
    });
    mockFetchEvents.mockResolvedValueOnce(sampleEvents);

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole('heading', { name: /discover & book unforgettable live experiences/i })
    ).not.toBeInTheDocument();

    await screen.findByText('Midnight Synthwave Live');

    fireEvent.change(screen.getByLabelText(/search events/i), { target: { value: 'TDD' } });
    expect(screen.getByText('Full-Stack TDD Summit 2026')).toBeInTheDocument();
    expect(screen.queryByText('Midnight Synthwave Live')).not.toBeInTheDocument();
  });

  it('shows error banner when fetching events fails', async () => {
    mockUseAuth.mockReturnValue({ user: null, token: null });
    mockFetchEvents.mockRejectedValueOnce(new Error('Network error'));

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network error');
    });
  });
});
