export type UserRole = 'farmer' | 'buyer' | 'admin' | 'officer';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  location?: string;
  isVerified: boolean;
  createdAt: string;
  phone?: string;
}

export interface Farm {
  id?: string;
  ownerId: string;
  name: string;
  location: string;
  landSize: number; // in decimals or acres
  soilType: string;
}

export interface CropRecord {
  id?: string;
  farmerId: string;
  farmId: string;
  type: string;
  plantingDate: string;
  harvestDate?: string;
  yield?: number; // harvested amount
  expenses: number;
  status: 'growing' | 'harvested' | 'sold';
}

export interface MarketProduct {
  id?: string;
  farmerId: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
  description: string;
  thumbnail: string;
  farmerName?: string;
}

export interface Order {
  id?: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface Suggestion {
  id?: string;
  officerId: string;
  officerName: string;
  farmerId: string;
  message: string;
  timestamp: string;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: any;
}
