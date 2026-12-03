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
