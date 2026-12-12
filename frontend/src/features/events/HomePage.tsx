import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Modal } from '../../components/ui/Modal';
import { openRazorpayCheckout } from '../../lib/razorpay';
import { useAuth } from '../auth/AuthContext';

interface DemoEvent {
  id: string;
  title: string;
  category: 'Concert' | 'Conference' | 'Workshop' | 'Festival' | 'Comedy' | 'Sports';
  city: 'Bengaluru' | 'Hyderabad' | 'Mumbai' | 'Delhi';
  dateLabel: string;
  venue: string;
  priceInr: number;
  availableSeats: number;
  featured?: boolean;
}

// Temporary development data until GET /api/events is connected
const TEMP_DEV_EVENTS: DemoEvent[] = [
  {
    id: 'evt-1',
    title: 'Midnight Synthwave Live',
    category: 'Concert',
    city: 'Bengaluru',
    dateLabel: 'Sep 03 • 8:00 PM',
    venue: 'Indiranagar Arena, Bengaluru',
    priceInr: 1499,
    availableSeats: 42,
    featured: true,
  },
  {
    id: 'evt-2',
    title: 'Full-Stack TDD Summit 2026',
    category: 'Conference',
    city: 'Hyderabad',
    dateLabel: 'Sep 12 • 10:00 AM',
    venue: 'HICC Convention, Hyderabad',
    priceInr: 2499,
    availableSeats: 18,
    featured: true,
  },
  {
    id: 'evt-3',
    title: 'Acoustic Sunset Sessions',
    category: 'Festival',
    city: 'Mumbai',
    dateLabel: 'Sep 19 • 6:30 PM',
    venue: 'Bayfront Amphitheatre, Mumbai',
    priceInr: 999,
    availableSeats: 0,
  },
  {
    id: 'evt-4',
    title: 'React & Tailwind Craft Workshop',
    category: 'Workshop',
    city: 'Bengaluru',
    dateLabel: 'Sep 25 • 2:00 PM',
    venue: 'Koramangala Studio, Bengaluru',
    priceInr: 799,
    availableSeats: 12,
  },
  {
    id: 'evt-5',
    title: 'Stand-Up Late Night Special',
    category: 'Comedy',
    city: 'Delhi',
    dateLabel: 'Oct 02 • 9:00 PM',
    venue: 'Hauz Khas Comedy Club, Delhi',
    priceInr: 599,
    availableSeats: 28,
  },
  {
    id: 'evt-6',
    title: 'Pro Badminton Masters',
    category: 'Sports',
    city: 'Hyderabad',
    dateLabel: 'Oct 10 • 5:00 PM',
    venue: 'Gachibowli Indoor Stadium, Hyderabad',
    priceInr: 1299,
    availableSeats: 65,
  },
];

const CATEGORIES = ['All', 'Concert', 'Conference', 'Workshop', 'Festival', 'Comedy', 'Sports'] as const;
const CITIES = ['All Cities', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Delhi'] as const;

export function HomePage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedCity, setSelectedCity] = useState<(typeof CITIES)[number]>('All Cities');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [bookingEvent, setBookingEvent] = useState<DemoEvent | null>(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  const filteredEvents = useMemo(() => {
    return TEMP_DEV_EVENTS.filter((event) => {
      const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
      const matchesCity = selectedCity === 'All Cities' || event.city === selectedCity;
      const matchesAvailability = !onlyAvailable || event.availableSeats > 0;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query);
      return matchesCategory && matchesCity && matchesAvailability && matchesSearch;
    });
  }, [search, selectedCategory, selectedCity, onlyAvailable]);

  const featuredEvents = filteredEvents.filter((e) => e.featured);
  const upcomingEvents = filteredEvents;

  const handleOpenBooking = (event: DemoEvent) => {
    setBookingEvent(event);
    setTicketCount(1);
    setPaymentError(null);
    setPaymentSuccess(null);
  };

  const handlePayWithRazorpay = async () => {
    if (!bookingEvent) return;
    setPaymentError(null);
    try {
      await openRazorpayCheckout({
        amount: bookingEvent.priceInr * ticketCount * 100,
        name: 'EVENTRA',
        description: `${bookingEvent.title} (${ticketCount} ticket${ticketCount > 1 ? 's' : ''})`,
        prefill: {
          name: user?.displayName ?? undefined,
          email: user?.email ?? undefined,
        },
        handler: (response) => {
          setPaymentSuccess(`Payment successful! ID: ${response.razorpay_payment_id}`);
          setBookingEvent(null);
        },
      });
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to start Razorpay checkout.');
    }
  };

  return (
    <div className="space-y-10">
      {/* Hero Section (hidden when user is logged in) */}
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

      {paymentSuccess && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 px-4 py-3 text-sm text-[var(--status-success)]"
        >
          {paymentSuccess}
        </div>
      )}

      {/* Search & Filters */}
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
              onChange={(e) => setSelectedCity(e.target.value as (typeof CITIES)[number])}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Available only
            </label>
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

      {/* Featured Events */}
      {featuredEvents.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Featured Events</h2>
            <span className="text-xs text-[var(--text-secondary)]">Temporary preview data</span>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {featuredEvents.map((event) => (
              <Card key={event.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="accent">{event.category}</Badge>
                    <span className="text-xs text-[var(--text-secondary)]">{event.dateLabel}</span>
                  </div>
                  <h3 className="text-lg font-semibold">{event.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{event.venue}</p>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <span className="text-base font-bold">₹{event.priceInr}</span>
                  <Button variant="primary" onClick={() => handleOpenBooking(event)}>
                    Book Now
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section id="upcoming-events" className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Upcoming Events</h2>
        {upcomingEvents.length === 0 ? (
          <Card>
            <p className="text-sm text-[var(--text-secondary)]">
              No events match your current search or filters.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((event) => {
              const soldOut = event.availableSeats === 0;
              return (
                <Card key={event.id} className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge>{event.category}</Badge>
                      <Badge variant={soldOut ? 'error' : 'success'}>
                        {soldOut ? 'Sold Out' : `${event.availableSeats} seats left`}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">{event.dateLabel}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{event.venue}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                    <span className="text-base font-bold">₹{event.priceInr}</span>
                    <Button
                      disabled={soldOut}
                      variant={soldOut ? 'secondary' : 'primary'}
                      onClick={() => handleOpenBooking(event)}
                    >
                      {soldOut ? 'Sold Out' : 'Book Now'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Booking & Razorpay Modal */}
      <Modal
        isOpen={Boolean(bookingEvent)}
        onClose={() => setBookingEvent(null)}
        title={bookingEvent ? `Book: ${bookingEvent.title}` : 'Book Event'}
      >
        {bookingEvent && (
          <div className="space-y-4">
            {paymentError && <ErrorBanner message={paymentError} />}
            <p className="text-sm text-[var(--text-secondary)]">
              {bookingEvent.dateLabel} • {bookingEvent.venue}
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
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-base font-bold">
              <span>Total</span>
              <span>₹{bookingEvent.priceInr * ticketCount}</span>
            </div>
            <Button type="button" onClick={handlePayWithRazorpay} className="w-full">
              Pay with Razorpay
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
