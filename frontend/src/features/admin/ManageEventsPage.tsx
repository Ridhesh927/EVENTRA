import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../lib/api-client';

export function ManageEventsPage() {
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('Concert');
  const [eventDate, setEventDate] = useState('');
  const [priceInr, setPriceInr] = useState('999');
  const [totalSeats, setTotalSeats] = useState('100');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateEvent = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    setIsSubmitting(true);

    try {
      const token = window.localStorage.getItem('app_jwt');
      await apiRequest('/events', {
        method: 'POST',
        token,
        body: JSON.stringify({
          code: code.trim(),
          title: title.trim(),
          venue: venue.trim(),
          category: category.trim(),
          eventDate: new Date(eventDate).toISOString(),
          pricePaise: Math.round(Number(priceInr) * 100),
          totalSeats: Number(totalSeats),
        }),
      });
      setStatus(`Event "${title.trim()}" created.`);
      setCode('');
      setTitle('');
      setVenue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Manage Events</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Admin-only event creation and inventory management.
        </p>
      </div>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Create New Event</h2>
        {error && <ErrorBanner message={error} />}
        {status && (
          <div
            role="status"
            className="rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 px-4 py-3 text-sm text-[var(--status-success)]"
          >
            {status}
          </div>
        )}

        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Event Code"
              placeholder="EVT-101"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <Input
              label="Category"
              placeholder="Concert"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </div>
          <Input
            label="Title"
            placeholder="Midnight Synthwave Live"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Venue"
            placeholder="Indiranagar Arena, Bengaluru"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Date & Time"
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
            />
            <Input
              label="Price (INR)"
              type="number"
              min={0}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              required
            />
            <Input
              label="Total Seats"
              type="number"
              min={1}
              value={totalSeats}
              onChange={(e) => setTotalSeats(e.target.value)}
              required
            />
          </div>
          <Button type="submit" isLoading={isSubmitting}>
            Create Event
          </Button>
        </form>
      </Card>
    </div>
  );
}
