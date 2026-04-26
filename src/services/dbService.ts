import { UserProfile, Farm, CropRecord, MarketProduct, Order, Suggestion } from '../types';

const API_BASE = '/api';

export const dbService = {
  // Users
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const res = await fetch(`${API_BASE}/users`);
    const users = await res.json();
    return users.find((u: any) => u.uid === uid) || null;
  },

  async setUserProfile(profile: UserProfile): Promise<void> {
    // Already handled in register API, but here for completeness
    console.log("Profile update not fully implemented in local mockup");
  },

  // Farms
  async getFarmerFarms(uid: string): Promise<Farm[]> {
    const res = await fetch(`${API_BASE}/farms/${uid}`);
    return res.json();
  },

  async addFarm(farm: Farm): Promise<string> {
    const res = await fetch(`${API_BASE}/farms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(farm)
    });
    const data = await res.json();
    return data.id;
  },

  async updateFarm(id: string, farm: Partial<Farm>): Promise<void> {
    const res = await fetch(`${API_BASE}/farms/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(farm)
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to update farm');
    }
  },

  async deleteFarm(id: string): Promise<void> {
    await fetch(`${API_BASE}/farms/${id}`, {
      method: 'DELETE'
    });
  },

  // Weather
  async getWeather(): Promise<any> {
    const res = await fetch(`${API_BASE}/weather`);
    return res.json();
  },

  // Crops
  async getCropRecords(uid: string): Promise<CropRecord[]> {
    const res = await fetch(`${API_BASE}/crops/${uid}`);
    return res.json();
  },

  async addCropRecord(record: CropRecord): Promise<string> {
    const res = await fetch(`${API_BASE}/crops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
    const data = await res.json();
    return data.id;
  },

  async updateCropRecord(id: string, record: Partial<CropRecord>): Promise<void> {
    const res = await fetch(`${API_BASE}/crops/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to update crop record');
    }
  },

  async deleteCropRecord(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/crops/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to delete crop record');
    }
  },

  // Marketplace
  async getAllProducts(): Promise<MarketProduct[]> {
    const res = await fetch(`${API_BASE}/products`);
    return res.json();
  },

  async addProduct(product: MarketProduct): Promise<string> {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    const data = await res.json();
    return data.id;
  },
  
  async updateProduct(id: string, product: Partial<MarketProduct>): Promise<void> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to update product');
    }
  },

  async deleteProduct(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Failed to delete product');
    }
  },

  // Orders
  async getBuyerOrders(uid: string): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/orders/buyer/${uid}`);
    return res.json();
  },

  async getFarmerOrders(uid: string): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/orders/farmer/${uid}`);
    return res.json();
  },

  async placeOrder(order: Order): Promise<string> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    const data = await res.json();
    return data.id;
  },

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
    await fetch(`${API_BASE}/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
  },

  // Suggestions
  async getFarmerSuggestions(uid: string): Promise<Suggestion[]> {
    const res = await fetch(`${API_BASE}/suggestions/${uid}`);
    return res.json();
  },

  async getOfficerSuggestions(uid: string): Promise<Suggestion[]> {
    const res = await fetch(`${API_BASE}/suggestions/officer/${uid}`);
    return res.json();
  },

  // Admin/System Stats
  async getSystemStats(): Promise<any> {
    const res = await fetch(`${API_BASE}/stats`);
    return res.json();
  },

  // Mock subscription (immediately returns)
  subscribeToCollection<T>(collectionName: string, filters: any, callback: (items: T[]) => void) {
    return () => {};
  }
};

