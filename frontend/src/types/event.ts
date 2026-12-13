export interface EventItem {
  id: string;
  code: string;
  title: string;
  description: string | null;
  venue: string;
  category: string;
  eventDate: string;
  pricePaise: number;
  totalSeats: number;
  availableSeats: number;
}
