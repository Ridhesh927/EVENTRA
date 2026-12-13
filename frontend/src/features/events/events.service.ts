import { apiRequest } from '../../lib/api-client';
import type { EventItem } from '../../types/event';

export async function fetchEvents(): Promise<EventItem[]> {
  const res = await apiRequest<{ events: EventItem[] }>('/events');
  return res.events;
}

export async function bookEvent(
  eventId: string,
  quantity: number,
  token: string,
  useWallet = false
): Promise<{ booking: { id: string; quantity: number; totalPaise: number; status: string } }> {
  return apiRequest(`/events/${eventId}/book`, {
    method: 'POST',
    token,
    body: JSON.stringify({ quantity, useWallet }),
  });
}
