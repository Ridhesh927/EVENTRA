import { jsPDF } from 'jspdf';
import type { BookingItem } from '../types/booking';

export function downloadBookingReceipt(booking: BookingItem): void {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text('EVENTRA — Ticket Receipt', 20, 24);

  doc.setFontSize(11);
  doc.text(`Booking ID: ${booking.id}`, 20, 42);
  doc.text(`Status: ${booking.status}`, 20, 50);
  doc.text(`Booked At: ${new Date(booking.bookedAt).toLocaleString()}`, 20, 58);

  doc.line(20, 66, 190, 66);

  doc.setFontSize(14);
  doc.text(booking.event.title, 20, 78);

  doc.setFontSize(11);
  doc.text(`Event Code: ${booking.event.code}`, 20, 88);
  doc.text(`Category: ${booking.event.category}`, 20, 96);
  doc.text(`Venue: ${booking.event.venue}`, 20, 104);
  doc.text(`Event Date: ${new Date(booking.event.eventDate).toLocaleString()}`, 20, 112);

  doc.line(20, 120, 190, 120);

  doc.text(`Quantity: ${booking.quantity}`, 20, 132);
  doc.text(`Price per Ticket: INR ${(booking.priceAtBookingPaise / 100).toFixed(2)}`, 20, 140);
  doc.setFontSize(13);
  doc.text(`Total Paid: INR ${(booking.totalPaise / 100).toFixed(2)}`, 20, 152);

  doc.save(`EVENTRA-Receipt-${booking.id}.pdf`);
}
