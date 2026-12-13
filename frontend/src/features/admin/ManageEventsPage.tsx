import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Input } from '../../components/ui/Input';
import { Loader } from '../../components/ui/Loader';
import { Modal } from '../../components/ui/Modal';
import { apiRequest } from '../../lib/api-client';
import type { EventItem } from '../../types/event';
import { fetchEvents } from '../events/events.service';
import { CreateEventModal } from './components/CreateEventModal';

export function ManageEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editVenue, setEditVenue] = useState('');
  const [editPriceInr, setEditPriceInr] = useState('');

  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoadingEvents(true);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const getToken = () => window.localStorage.getItem('app_jwt');

  const openEditModal = (event: EventItem) => {
    setEditingEvent(event);
    setEditTitle(event.title);
    setEditVenue(event.venue);
    setEditPriceInr(String(event.pricePaise / 100));
    setError(null);
    setStatus(null);
  };

  const handleUpdateEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    setError(null);
    setStatus(null);
    try {
      await apiRequest(`/events/${editingEvent.id}`, {
        method: 'PUT',
        token: getToken(),
        body: JSON.stringify({
          title: editTitle.trim(),
          venue: editVenue.trim(),
          pricePaise: Math.round(Number(editPriceInr) * 100),
        }),
      });
      setStatus(`Updated "${editTitle.trim()}".`);
      setEditingEvent(null);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update event.');
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const seats = Number(seatInputs[eventId] ?? 0);
    if (!Number.isInteger(seats) || seats <= 0) {
      setError('Enter a positive integer number of seats to add.');
      return;
    }
    setError(null);
    setStatus(null);
    try {
      await apiRequest(`/events/${eventId}/add-seats`, {
        method: 'POST',
        token: getToken(),
        body: JSON.stringify({ seats }),
      });
      setSeatInputs((prev) => ({ ...prev, [eventId]: '' }));
      setStatus(`Added ${seats} seats.`);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats.');
    }
  };

  const handleDeleteEvent = async (event: EventItem) => {
    setError(null);
    setStatus(null);
    try {
      await apiRequest(`/events/${event.id}`, {
        method: 'DELETE',
        token: getToken(),
      });
      setStatus(`Deleted "${event.title}".`);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Manage Events</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Admin-only event creation, editing, deletion, and seat inventory management.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>+ Create Event</Button>
      </div>

      {error && <ErrorBanner message={error} />}
      {status && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 px-4 py-3 text-sm text-[var(--status-success)]"
        >
          {status}
        </div>
      )}

      <CreateEventModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={loadEvents}
      />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Existing Events &amp; Inventory</h2>
        {loadingEvents ? (
          <Loader label="Loading events..." />
        ) : events.length === 0 ? (
          <Card>
            <p className="text-sm text-[var(--text-secondary)]">No events found.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {events.map((event) => (
              <Card key={event.id} className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge>{event.code}</Badge>
                      <Badge variant="accent">{event.category}</Badge>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold">{event.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {new Date(event.eventDate).toLocaleString()} • {event.venue}
                    </p>
                  </div>
                  <span className="text-sm font-bold">
                    ₹{(event.pricePaise / 100).toFixed(2)}
                  </span>
                </div>

                <div className="text-xs text-[var(--text-secondary)]">
                  Seats: {event.availableSeats} available / {event.totalSeats} total
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    placeholder="Add seats"
                    aria-label={`Add seats for ${event.title}`}
                    value={seatInputs[event.id] ?? ''}
                    onChange={(e) =>
                      setSeatInputs((prev) => ({ ...prev, [event.id]: e.target.value }))
                    }
                    className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void handleAddSeats(event.id)}
                  >
                    + Add Seats
                  </Button>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <Button type="button" variant="secondary" onClick={() => openEditModal(event)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => void handleDeleteEvent(event)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Modal
        isOpen={Boolean(editingEvent)}
        onClose={() => setEditingEvent(null)}
        title={editingEvent ? `Edit: ${editingEvent.title}` : 'Edit Event'}
      >
        <form onSubmit={handleUpdateEvent} className="space-y-4">
          <Input
            label="Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
          />
          <Input
            label="Venue"
            value={editVenue}
            onChange={(e) => setEditVenue(e.target.value)}
            required
          />
          <Input
            label="Price (INR)"
            type="number"
            min={0}
            value={editPriceInr}
            onChange={(e) => setEditPriceInr(e.target.value)}
            required
          />
          <Button type="submit" className="w-full">
            Save Changes
          </Button>
        </form>
      </Modal>
    </div>
  );
}
