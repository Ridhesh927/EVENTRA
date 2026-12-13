import { apiRequest } from '../../lib/api-client';
import type { EventItem } from '../../types/event';

export async function fetchEvents(): Promise<EventItem[]> {
  const res = await apiRequest<{ events: EventItem[] }>('/events');
  return res.events;
}

export async function createBookingPaymentOrder(
  eventId: string,
  quantity: number,
  token: string,
  useWallet = false
): Promise<{ order: { id: string; amount: number } | null; remainingPaise: number }> {
  return apiRequest(`/events/${eventId}/payment-order`, {
    method: 'POST',
    token,
    body: JSON.stringify({ quantity, useWallet }),
  });
}

export async function bookEvent(
  eventId: string,
  quantity: number,
  token: string,
  useWallet = false,
  payment?: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }
): Promise<{ booking: { id: string; quantity: number; totalPaise: number; status: string } }> {
  return apiRequest(`/events/${eventId}/book`, {
    method: 'POST',
    token,
    body: JSON.stringify({ quantity, useWallet, ...payment }),
  });
}
