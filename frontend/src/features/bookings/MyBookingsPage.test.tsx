import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { MyBookingsPage } from './MyBookingsPage';

const mockFetchMyBookings = vi.fn();
const mockCancelBooking = vi.fn();

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'USER' },
    token: 'jwt-token',
  }),
}));

vi.mock('./bookings.service', () => ({
  fetchMyBookings: (token: string) => mockFetchMyBookings(token),
  cancelBooking: (id: string, token: string) => mockCancelBooking(id, token),
}));

describe('MyBookingsPage', () => {
  it('renders bookings and cancels a confirmed booking', async () => {
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    mockFetchMyBookings
      .mockResolvedValueOnce([
        {
          id: 'b1',
          userId: 'u1',
          eventId: 'e1',
          quantity: 2,
          priceAtBookingPaise: 100000,
          totalPaise: 200000,
          status: 'CONFIRMED',
          bookedAt: new Date().toISOString(),
          cancelledAt: null,
          event: {
            id: 'e1',
            code: 'EVT-1',
            title: 'Future Concert',
            description: null,
            venue: 'Bengaluru',
            category: 'Concert',
            eventDate: futureDate,
            pricePaise: 100000,
            totalSeats: 10,
            availableSeats: 8,
          },
        },
      ])
      .mockResolvedValueOnce([]);
    mockCancelBooking.mockResolvedValueOnce({});

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Future Concert')).toBeInTheDocument();
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancel booking/i }));
    await waitFor(() => {
      expect(mockCancelBooking).toHaveBeenCalledWith('b1', 'jwt-token');
    });
  });
});
