import { ApiError } from '../../utils/api-error.js';
import { eventsRepository, type EventSearchFilters } from './events.repository.js';
import type { CreateEventInput, UpdateEventInput } from './events.schema.js';

export const eventsService = {
  list() {
    return eventsRepository.findAll();
  },

  search(filters: EventSearchFilters) {
    return eventsRepository.search(filters);
  },

  async create(input: CreateEventInput) {
    const existing = await eventsRepository.findByCode(input.code);
    if (existing) {
      throw new ApiError(409, 'Event code already exists');
    }
    return eventsRepository.create(input);
  },

  async update(id: string, input: UpdateEventInput) {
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
    return eventsRepository.delete(id);
  },

  async addSeats(id: string, seats: number) {
    const existing = await eventsRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'Event not found');
    }
    return eventsRepository.addSeats(id, seats);
  },
};
