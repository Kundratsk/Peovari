export interface RentalItem {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  additionalDayPrice: number;
  quantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}
export interface RentalItemImage {
  id: string;
  rentalItemId: string;
  fileName: string;
  imageUrl: string;
  isPrimary: boolean;
  createdAt: string;
}
