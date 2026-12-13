import { apiRequest } from '../../lib/api-client';
import type { BookingItem } from '../../types/booking';

export async function fetchMyBookings(token: string): Promise<BookingItem[]> {
  const res = await apiRequest<{ bookings: BookingItem[] }>('/bookings/me', { token });
  return res.bookings;
}

export async function cancelBooking(
  bookingId: string,
  token: string
): Promise<{ booking: BookingItem }> {
  return apiRequest(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
    token,
  });
}
