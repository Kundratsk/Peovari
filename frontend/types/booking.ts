export interface CreateBooking {
  rentalItemId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  startDate: string;
  endDate: string;
  quantity: number;
  eventAddress: string;
  notes: string;
}

export interface Booking extends CreateBooking {
  id: string;
  rentalItemName: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string | null;
}

export enum BookingStatus {
  Pending = 0,
  Confirmed = 1,
  Rejected = 2,
  Cancelled = 3,
  Completed = 4,
}

export interface AvailabilityResponse {
  isAvailable: boolean;
}

export interface AvailabilityDay {
  date: string;
  availableQuantity: number;
  isAvailable: boolean;
}
