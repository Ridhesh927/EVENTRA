import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../auth/AuthContext';

interface DemoEvent {
  id: string;
  title: string;
  category: 'Concert' | 'Conference' | 'Workshop' | 'Festival';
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
    dateLabel: 'Sep 19 • 6:30 PM',
    venue: 'Bayfront Amphitheatre, Mumbai',
    priceInr: 999,
    availableSeats: 0,
  },
  {
    id: 'evt-4',
    title: 'React & Tailwind Craft Workshop',
    category: 'Workshop',
    dateLabel: 'Sep 25 • 2:00 PM',
    venue: 'Koramangala Studio, Bengaluru',
    priceInr: 799,
    availableSeats: 12,
  },
];

const CATEGORIES = ['All', 'Concert', 'Conference', 'Workshop', 'Festival'] as const;

export function HomePage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filteredEvents = useMemo(() => {
    return TEMP_DEV_EVENTS.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' || event.category === selectedCategory;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const featuredEvents = filteredEvents.filter((e) => e.featured);
  const upcomingEvents = filteredEvents;

  return (
    <div className="space-y-12">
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

      {/* Search & Category Filters */}
      <section aria-label="Search and filter events" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search events by title or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none sm:max-w-md"
          />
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
        </div>
      </section>

      {/* Featured Events */}
      {featuredEvents.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Featured Events</h2>
            <span className="text-xs text-[var(--text-secondary)]">
              Temporary preview data
            </span>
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
                  <Link to="/events">
                    <Button variant="primary">View Details</Button>
                  </Link>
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
              No events match your current search or category filter.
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
                    <Button disabled={soldOut} variant={soldOut ? 'secondary' : 'primary'}>
                      {soldOut ? 'Sold Out' : 'Book Now'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
