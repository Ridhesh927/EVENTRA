import { useCallback, useEffect, useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Loader } from '../../components/ui/Loader';
import { downloadBookingReceipt } from '../../lib/receipt';
import type { BookingItem } from '../../types/booking';
import { useAuth } from '../auth/AuthContext';
import { cancelBooking, fetchMyBookings } from './bookings.service';

export function MyBookingsPage() {
  const { token, refreshUser } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyBookings(token);
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    if (!token || cancellingId) return;
    setError(null);
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId, token);
      await Promise.all([loadBookings(), refreshUser()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Bookings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          View your ticket reservations and manage cancellations.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Loader label="Loading your bookings..." />
      ) : bookings.length === 0 ? (
        <Card>
          <p className="text-sm text-[var(--text-secondary)]">
            You have no bookings yet.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'CANCELLED';
            const eventStarted = new Date(booking.event.eventDate) <= new Date();
            const canCancel = !isCancelled && !eventStarted;

            return (
              <Card key={booking.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={isCancelled ? 'error' : 'success'}>
                      {booking.status}
                    </Badge>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {new Date(booking.bookedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold">{booking.event.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {new Date(booking.event.eventDate).toLocaleString()} • {booking.event.venue}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Quantity: {booking.quantity} × ₹{(booking.priceAtBookingPaise / 100).toFixed(2)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                  <span className="text-base font-bold">
                    Total: ₹{(booking.totalPaise / 100).toFixed(2)}
                  </span>
                  <div className="flex items-center gap-2">
                    {!isCancelled && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => downloadBookingReceipt(booking)}
                      >
                        Download Receipt (PDF)
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        variant="danger"
                        isLoading={cancellingId === booking.id}
                        onClick={() => void handleCancel(booking.id)}
                      >
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
