import type { EventItem } from './event';

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  quantity: number;
  priceAtBookingPaise: number;
  totalPaise: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  event: EventItem;
}
