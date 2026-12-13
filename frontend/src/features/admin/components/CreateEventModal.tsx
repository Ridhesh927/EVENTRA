import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { ErrorBanner } from '../../../components/ui/ErrorBanner';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { apiRequest } from '../../../lib/api-client';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => Promise<void> | void;
}

export function CreateEventModal({ isOpen, onClose, onCreated }: CreateEventModalProps) {
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Pune');
  const [category, setCategory] = useState('Concert');
  const [eventDate, setEventDate] = useState('');
  const [priceInr, setPriceInr] = useState('999');
  const [totalSeats, setTotalSeats] = useState('100');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const token = window.localStorage.getItem('app_jwt');
      await apiRequest('/events', {
        method: 'POST',
        token,
        body: JSON.stringify({
          code: code.trim(),
          title: title.trim(),
          venue: `${venue.trim()}, ${city}`,
          category: category.trim(),
          eventDate: new Date(eventDate).toISOString(),
          pricePaise: Math.round(Number(priceInr) * 100),
          totalSeats: Number(totalSeats),
        }),
      });
      setCode('');
      setTitle('');
      setVenue('');
      await onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Event">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Event Code"
            placeholder="EVT-101"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="modal-event-category"
              className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Category
            </label>
            <select
              id="modal-event-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="Concert">Concert</option>
              <option value="Conference">Conference</option>
              <option value="Workshop">Workshop</option>
              <option value="Festival">Festival</option>
              <option value="Comedy">Comedy</option>
              <option value="Sports">Sports</option>
              <option value="Education">Education</option>
            </select>
          </div>
        </div>
        <Input
          label="Title"
          placeholder="Midnight Synthwave Live"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Venue"
            placeholder="Indiranagar Arena"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            required
          />
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="modal-event-city"
              className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
            >
              City
            </label>
            <select
              id="modal-event-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="Pune">Pune</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Chennai">Chennai</option>
              <option value="Mumbai">Mumbai</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Date & Time"
            type="datetime-local"
            min={new Date().toISOString().slice(0, 16)}
            max={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)}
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
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Create Event
        </Button>
      </form>
    </Modal>
  );
}
