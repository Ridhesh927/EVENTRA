import { ApiError } from '../../utils/api-error.js';
import { eventsRepository, type EventSearchFilters } from './events.repository.js';
import type { CreateEventInput, UpdateEventInput } from './events.schema.js';

function validateEventDateWindow(date: Date): void {
  const now = new Date();
  const oneYearFromNow = new Date(now);
  oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

  if (date <= now) {
    throw new ApiError(400, 'Event date must be in the future');
  }
  if (date > oneYearFromNow) {
    throw new ApiError(400, 'Event date cannot be more than 1 year in the future');
  }
}

function getEventStatus(eventDate: Date): 'UPCOMING' | 'STARTED' | 'COMPLETED' {
  const now = Date.now();
  const start = eventDate.getTime();
  if (start > now) return 'UPCOMING';
  if (now - start < 3 * 60 * 60 * 1000) return 'STARTED';
  return 'COMPLETED';
}

function withStatus<T extends { eventDate: Date }>(event: T) {
  return { ...event, status: getEventStatus(event.eventDate) };
}

export const eventsService = {
  async list() {
    const events = await eventsRepository.findAll();
    return events.map(withStatus);
  },

  async search(filters: EventSearchFilters) {
    const events = await eventsRepository.search(filters);
    return events.map(withStatus);
  },

  async create(input: CreateEventInput) {
    validateEventDateWindow(input.eventDate);
    const existing = await eventsRepository.findByCode(input.code);
    if (existing) {
      throw new ApiError(409, 'Event code already exists');
    }
    return eventsRepository.create(input);
  },

  async update(id: string, input: UpdateEventInput) {
    if (input.eventDate !== undefined) {
      validateEventDateWindow(input.eventDate);
    }
    const existing = await eventsRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Event not found');
    }
    return eventsRepository.update(id, input);
  },

  async remove(id: string) {
    const existing = await eventsRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Event not found');
    }
    return eventsRepository.deleteWithRefunds(id);
  },

  async addSeats(id: string, seats: number) {
    const existing = await eventsRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Event not found');
    }
    return eventsRepository.addSeats(id, seats);
  },
};
