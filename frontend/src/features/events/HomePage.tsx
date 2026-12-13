import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Loader } from '../../components/ui/Loader';
import { Modal } from '../../components/ui/Modal';
import { openRazorpayCheckout } from '../../lib/razorpay';
import type { EventItem } from '../../types/event';
import { CreateEventModal } from '../admin/components/CreateEventModal';
import { useAuth } from '../auth/AuthContext';
import { bookEvent, createBookingPaymentOrder, fetchEvents } from './events.service';

const CATEGORIES = ['All', 'Concert', 'Conference', 'Workshop', 'Festival', 'Comedy', 'Sports', 'Education'] as const;
const CITIES = ['All Cities', 'Pune', 'Bengaluru', 'Chennai', 'Mumbai'] as const;

const CATEGORY_IMAGES: Record<string, string> = {
  concert: 'https://drive.google.com/thumbnail?id=1YbI9nDmQ_xNEaYPvrqFK2g1r4lgRvfX7&sz=w800',
  conference: 'https://drive.google.com/thumbnail?id=17vq8MDLQf42AH3qOkJCUJJEwKyU8Bj1u&sz=w800',
  education: 'https://drive.google.com/thumbnail?id=1H5RKbXkffmaCp-0K9tK7JIZZG0sRLYWy&sz=w800',
  workshop: 'https://drive.google.com/thumbnail?id=1EJgrQDunkb3YUeeLabwanU8Mlpz6kqD4&sz=w800',
  comedy: 'https://drive.google.com/thumbnail?id=1WpqMmxt9H8kkcyJ5cqOEwx7GdteuVrVF&sz=w800',
  festival: 'https://drive.google.com/thumbnail?id=1yS6utCjGxnO-3iNuTVOjPYLWlChL-Xqs&sz=w800',
  sports: 'https://drive.google.com/thumbnail?id=1o_zSPsvaKvlZGnuPokfttQm-h1sR3NQm&sz=w800',
};

export function HomePage() {
  const { user, token, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All Cities');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'full'>('all');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [useWallet, setUseWallet] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        event.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesCity =
        selectedCity === 'All Cities' ||
        event.venue.toLowerCase().includes(selectedCity.toLowerCase());
      const matchesAvailability =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && event.availableSeats > 0) ||
        (availabilityFilter === 'full' && event.availableSeats === 0);
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query);
      return matchesCategory && matchesCity && matchesAvailability && matchesSearch;
    });
  }, [events, search, selectedCategory, selectedCity, availabilityFilter]);

  const handleOpenBooking = (event: EventItem) => {
    if (!user || !token) {
      navigate('/login');
      return;
    }
    setBookingEvent(event);
    setTicketCount(1);
    setUseWallet((user.walletBalancePaise ?? 0) > 0);
    setBookingError(null);
    setBookingSuccess(null);
  };

  const handleConfirmBooking = async () => {
    if (!bookingEvent || !token || isBooking) return;
    setBookingError(null);
    if (ticketCount < 1 || !Number.isInteger(ticketCount)) {
      setBookingError('Ticket quantity must be at least 1.');
      return;
    }
    if (ticketCount > bookingEvent.availableSeats) {
      setBookingError(`Only ${bookingEvent.availableSeats} seat(s) available.`);
      return;
    }
    setIsBooking(true);

    const totalPaise = bookingEvent.pricePaise * ticketCount;
    const walletPaise = useWallet ? Math.min(user?.walletBalancePaise ?? 0, totalPaise) : 0;
    const remainingPaise = totalPaise - walletPaise;

    if (remainingPaise <= 0) {
      try {
        const res = await bookEvent(bookingEvent.id, ticketCount, token, true);
        setBookingSuccess(
          `Booking confirmed using Wallet! ID: ${res.booking.id} (${res.booking.quantity} ticket${
            res.booking.quantity > 1 ? 's' : ''
          } • ₹${(res.booking.totalPaise / 100).toFixed(2)})`
        );
        setBookingEvent(null);
        await Promise.all([loadEvents(), refreshUser()]);
      } catch (err) {
        setBookingError(err instanceof Error ? err.message : 'Failed to complete booking.');
      } finally {
        setIsBooking(false);
      }
      return;
    }

    try {
      const { order } = await createBookingPaymentOrder(
        bookingEvent.id,
        ticketCount,
        token,
        useWallet
      );
      if (!order) {
        const res = await bookEvent(bookingEvent.id, ticketCount, token, true);
        setBookingSuccess(
          `Booking confirmed using Wallet! ID: ${res.booking.id} (${res.booking.quantity} ticket${
            res.booking.quantity > 1 ? 's' : ''
          } • ₹${(res.booking.totalPaise / 100).toFixed(2)})`
        );
        setBookingEvent(null);
        await Promise.all([loadEvents(), refreshUser()]);
        setIsBooking(false);
        return;
      }

      await openRazorpayCheckout({
        amount: order.amount,
        order_id: order.id,
        name: 'EVENTRA',
        description: `${bookingEvent.title} (${ticketCount} ticket${ticketCount > 1 ? 's' : ''})`,
        prefill: {
          name: user?.name ?? undefined,
          email: user?.email ?? undefined,
        },
        handler: async (paymentRes) => {
          try {
            const res = await bookEvent(bookingEvent.id, ticketCount, token, useWallet, {
              razorpayOrderId: paymentRes.razorpay_order_id,
              razorpayPaymentId: paymentRes.razorpay_payment_id,
              razorpaySignature: paymentRes.razorpay_signature,
            });
            setBookingSuccess(
              `Booking confirmed! ID: ${res.booking.id} • Payment: ${paymentRes.razorpay_payment_id} (${res.booking.quantity} ticket${
                res.booking.quantity > 1 ? 's' : ''
              } • ₹${(res.booking.totalPaise / 100).toFixed(2)})`
            );
            setBookingEvent(null);
            await Promise.all([loadEvents(), refreshUser()]);
          } catch (err) {
            setBookingError(
              err instanceof Error ? err.message : 'Payment succeeded but booking failed.'
            );
          } finally {
            setIsBooking(false);
          }
        },
      });
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Unable to start Razorpay checkout.');
      setIsBooking(false);
    }
  };

  return (
    <div className="space-y-10">
      {user?.role === 'ADMIN' && (
        <section className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)]/90 p-6 backdrop-blur-md sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <Badge variant="accent">Admin Controls</Badge>
              <h2 className="text-2xl font-bold tracking-tight">Create &amp; Manage Events</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Publish new events, set ticket pricing, and manage seat inventory.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setIsCreateOpen(true)} className="px-5 py-2.5 text-sm">
                + Create Event
              </Button>
              <Link to="/admin/events">
                <Button variant="secondary" className="px-5 py-2.5 text-sm">
                  Manage Events
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {!user && (
        <section className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-8 backdrop-blur-md sm:p-12">
          <div className="max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">Live Events</Badge>
              <Badge>Instant Booking</Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Discover &amp; Book Unforgettable Live Experiences
            </h1>
            <p className="text-sm text-[var(--text-secondary)] sm:text-base">
              Concerts, tech conferences, workshops, and festivals — reserve your seats in seconds
              with EVENTRA.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href="#upcoming-events">
                <Button>Explore Events</Button>
              </a>
              <Link to="/register">
                <Button variant="secondary">Create Account</Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {bookingSuccess && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 px-4 py-3 text-sm text-[var(--status-success)]"
        >
          {bookingSuccess}
        </div>
      )}

      <section aria-label="Search and filter events" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search events by title or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none sm:max-w-md"
          />

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by city"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available' | 'full')}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">All Events</option>
              <option value="available">Available</option>
              <option value="full">Fully Booked</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                selectedCategory === category
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section id="upcoming-events" className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Upcoming Events</h2>
        {loading ? (
          <Loader label="Loading events..." />
        ) : loadError ? (
          <ErrorBanner message={loadError} />
        ) : filteredEvents.length === 0 ? (
          <Card>
            <p className="text-sm text-[var(--text-secondary)]">
              No events found.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const soldOut = event.availableSeats === 0;
              const isPast = new Date(event.eventDate) <= new Date();
              const disabled = soldOut || isPast;
              const imageUrl = CATEGORY_IMAGES[event.category.toLowerCase()];
              return (
                <Card
                  key={event.id}
                  className="flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1.5 hover:border-[var(--accent)]/60 hover:shadow-lg hover:shadow-[var(--accent)]/10"
                >
                  <div className="space-y-3">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={event.title}
                        className="aspect-video w-full rounded-lg object-cover"
                        loading="lazy"
                      />
                    )}
                    <div className="flex items-center justify-between">
                      <Badge>{event.category}</Badge>
                      <Badge variant={disabled ? 'error' : 'success'}>
                        {isPast
                          ? 'Ended'
                          : soldOut
                            ? 'Sold Out'
                            : `${event.availableSeats} seats left`}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {new Date(event.eventDate).toLocaleString()}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">{event.venue}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                    <span className="text-base font-bold">
                      ₹{(event.pricePaise / 100).toFixed(2)}
                    </span>
                    <Button
                      disabled={disabled}
                      variant={disabled ? 'secondary' : 'primary'}
                      onClick={() => handleOpenBooking(event)}
                    >
                      {isPast ? 'Ended' : soldOut ? 'Sold Out' : 'Book Now'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <CreateEventModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={loadEvents}
      />

      <Modal
        isOpen={Boolean(bookingEvent)}
        onClose={() => setBookingEvent(null)}
        title={bookingEvent ? `Book: ${bookingEvent.title}` : 'Book Event'}
      >
        {bookingEvent && (
          <div className="space-y-4">
            {bookingError && <ErrorBanner message={bookingError} />}
            <p className="text-sm text-[var(--text-secondary)]">
              {new Date(bookingEvent.eventDate).toLocaleString()} • {bookingEvent.venue}
            </p>
            <div className="flex items-center justify-between">
              <label htmlFor="ticket-count" className="text-sm font-medium">
                Tickets
              </label>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={bookingEvent.availableSeats}
                value={ticketCount}
                onChange={(e) => setTicketCount(Math.max(1, Number(e.target.value)))}
                className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm"
              />
            </div>
            {(user?.walletBalancePaise ?? 0) > 0 && (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                Use Wallet Balance (₹{((user?.walletBalancePaise ?? 0) / 100).toFixed(2)})
              </label>
            )}
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-base font-bold">
              <span>Total</span>
              <span>₹{((bookingEvent.pricePaise * ticketCount) / 100).toFixed(2)}</span>
            </div>
            <Button
              type="button"
              isLoading={isBooking}
              onClick={handleConfirmBooking}
              className="w-full"
            >
              Pay with Razorpay &amp; Book
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
