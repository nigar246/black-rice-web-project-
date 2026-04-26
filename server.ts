import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

import fs from 'fs';

import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// Helper to load/save data
function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  }
  return null;
}

const initialData = loadData();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // In-memory data store (simulating MySQL/Database)
  let users = initialData?.users || [
    { uid: 'farmer-1', email: 'farmer@preview.com', name: 'Farmer', role: 'farmer', location: 'Sylhet', isVerified: true },
    { uid: 'buyer-1', email: 'buyer@preview.com', name: 'buyer@preview.com', role: 'buyer', isVerified: true },
    { uid: 'admin-1', email: 'admin@preview.com', name: 'System Admin', role: 'admin', isVerified: true },
    { uid: 'officer-1', email: 'officer@preview.com', name: 'Agri Officer', role: 'officer', isVerified: true },
  ];
  let farms = initialData?.farms || [
    { id: 'f-1', ownerId: 'farmer-1', name: 'Green Valley Farm', location: 'Sylhet', landSize: 5, soilType: 'Loamy' }
  ];
  let products = initialData?.products || [
    { id: 'p1', farmerId: 'farmer-1', farmerName: 'Farmer', name: 'Premium Black Rice (BRRI 100)', price: 150, stock: 100, unit: 'kg', description: 'Freshly harvested black rice with high nutrient content.', thumbnail: 'https://images.unsplash.com/photo-1590483734733-39bc177ba081?q=80&w=2576&auto=format&fit=crop' },
    { id: 'p2', farmerId: 'farmer-1', farmerName: 'Farmer', name: 'Organic Kalonunia', price: 210, stock: 45, unit: 'kg', description: 'Rare aromatic black rice variety.', thumbnail: 'https://images.unsplash.com/photo-1586201327693-866199f14162?q=80&w=2576&auto=format&fit=crop' }
  ];
  let crops = initialData?.crops || [
    { id: 'c1', farmerId: 'farmer-1', farmId: 'f-1', type: 'Black Rice BRRI 100', plantingDate: '2024-03-10', expenses: 12000, status: 'growing' },
    { id: 'c2', farmerId: 'farmer-1', farmId: 'f-1', type: 'Aromatic Black Rice', plantingDate: '2024-02-15', expenses: 8500, status: 'harvested' }
  ];
  let orders = initialData?.orders || [
    { id: 'o1', buyerId: 'buyer-1', sellerId: 'farmer-1', productId: 'p1', productName: 'Premium Black Rice (BRRI 100)', quantity: 2, totalPrice: 300, status: 'delivered', createdAt: '2024-03-20T10:00:00Z' },
    { id: 'o2', buyerId: 'buyer-1', sellerId: 'farmer-1', productId: 'p2', productName: 'Organic Kalonunia', quantity: 1, totalPrice: 210, status: 'pending', createdAt: '2024-04-18T14:30:00Z' }
  ];
  let suggestions = initialData?.suggestions || [
    { id: 's1', farmerId: 'farmer-1', officerId: 'officer-1', officerName: 'Agri Officer', message: 'The humidity levels in Sylhet are high. Ensure proper drainage for the BRRI 100 crop to avoid fungal issues.', timestamp: new Date().toISOString() }
  ];

  const saveData = () => {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users, farms, products, crops, orders, suggestions }, null, 2));
  };

  // Weather API with Live Data
  app.get('/api/weather', async (req, res) => {
    try {
      // Default to Sylhet coordinates (Lat: 24.8949, Lon: 91.8687)
      const lat = req.query.lat || '24.8949';
      const lon = req.query.lon || '91.8687';
      
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
      
      const response = await fetch(weatherUrl);
      if (!response.ok) throw new Error('Weather service unavailable');
      
      const data: any = await response.json();
      const current = data.current;

      const getWeatherCondition = (code: number) => {
        if (code === 0) return 'Clear Sky';
        if (code >= 1 && code <= 3) return 'Partly Cloudy';
        if (code >= 45 && code <= 48) return 'Foggy';
        if (code >= 51 && code <= 67) return 'Rainy';
        if (code >= 71 && code <= 77) return 'Snowy';
        if (code >= 80 && code <= 82) return 'Rain Showers';
        if (code >= 95) return 'Thunderstorm';
        return 'Clear';
      };

      res.json({
        temp: Math.round(current.temperature_2m),
        condition: getWeatherCondition(current.weather_code),
        forecast: 'Live from Open-Meteo',
        humidity: `${current.relative_humidity_2m}%`,
        wind: `${current.wind_speed_10m} km/h`
      });
    } catch (error) {
      console.error('Weather API Error:', error);
      res.json({
        temp: 28,
        condition: 'Clear',
        forecast: 'Weather service offline',
        humidity: '60%',
        wind: '10 km/h'
      });
    }
  });

  app.get('/api/auth/login', (req, res) => {
    const { email } = req.query;
    const user = users.find(u => u.email === email);
    res.json({ user });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    
    // For preview purposes, we accept 'password123' for preview accounts or any password for new ones
    // In a real app, use bcrypt to hash and compare
    if (user) {
      if (email.endsWith('@preview.com') && password !== 'password123') {
        return res.status(401).json({ error: 'Invalid preview password' });
      }
      res.json({ user });
    } else {
      res.status(401).json({ error: 'User not found' });
    }
  });

  app.post('/api/auth/register', (req, res) => {
    const newUser = { ...req.body, uid: 'u' + Date.now(), isVerified: false };
    users.push(newUser);
    saveData();
    res.json({ user: newUser });
  });

  app.patch('/api/users/:uid/verify', (req, res) => {
    const userIndex = users.findIndex(u => u.uid === req.params.uid);
    if (userIndex !== -1) {
      users[userIndex].isVerified = true;
      saveData();
      res.json(users[userIndex]);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  app.get('/api/stats', (req, res) => {
    res.json({
      totalUsers: users.length,
      unverifiedUsers: users.filter(u => !u.isVerified).length,
      totalOrders: orders.length,
      activeCrops: crops.filter(c => c.status === 'growing').length,
      totalFarmers: users.filter(u => u.role === 'farmer').length,
      totalBuyers: users.filter(u => u.role === 'buyer').length,
      marketVolume: orders.reduce((sum, o) => sum + o.totalPrice, 0)
    });
  });

  app.get('/api/users', (req, res) => res.json(users));
  
  app.get('/api/farms/:userId', (req, res) => {
    res.json(farms.filter(f => f.ownerId === req.params.userId));
  });

  app.post('/api/farms', (req, res) => {
    const farm = { ...req.body, id: 'f' + Date.now() };
    farms.push(farm);
    saveData();
    res.status(201).json(farm);
  });

  app.put('/api/farms/:id', (req, res) => {
    const { id } = req.params;
    const index = farms.findIndex(f => f.id === id);
    if (index !== -1) {
      // Merge changes, but ensure ID and ownerId remain unchanged
      farms[index] = { ...farms[index], ...req.body, id: farms[index].id, ownerId: farms[index].ownerId };
      saveData();
      res.json(farms[index]);
    } else {
      res.status(404).json({ error: 'Farm not found' });
    }
  });

  app.delete('/api/farms/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = farms.length;
    farms = farms.filter(f => f.id !== id);
    
    if (farms.length < initialLength) {
      // Also remove crops associated with this farm
      crops = crops.filter(c => c.farmId !== id);
      saveData();
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Farm not found' });
    }
  });

  app.get('/api/products', (req, res) => {
    const { farmerId } = req.query;
    if (farmerId) {
      return res.json(products.filter(p => p.farmerId === farmerId));
    }
    res.json(products);
  });
  app.post('/api/products', (req, res) => {
    console.log('Adding product:', req.body);
    const product = { ...req.body, id: 'p' + Date.now() };
    products.push(product);
    saveData();
    res.json(product);
  });

  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...req.body, id: products[index].id, farmerId: products[index].farmerId };
      saveData();
      res.json(products[index]);
    } else {
      res.status(404).json({ error: 'Product not found' });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = products.length;
    products = products.filter(p => p.id !== id);
    if (products.length < initialLength) {
      saveData();
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Product not found' });
    }
  });

  app.get('/api/crops/:userId', (req, res) => {
    res.json(crops.filter(c => c.farmerId === req.params.userId));
  });
  app.post('/api/crops', (req, res) => {
    const crop = { ...req.body, id: 'c' + Date.now() };
    crops.push(crop);
    saveData();
    res.json(crop);
  });

  app.put('/api/crops/:id', (req, res) => {
    const { id } = req.params;
    const index = crops.findIndex(c => c.id === id);
    if (index !== -1) {
      crops[index] = { ...crops[index], ...req.body, id: crops[index].id, farmerId: crops[index].farmerId };
      saveData();
      res.json(crops[index]);
    } else {
      res.status(404).json({ error: 'Crop record not found' });
    }
  });

  app.delete('/api/crops/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = crops.length;
    crops = crops.filter(c => c.id !== id);
    if (crops.length < initialLength) {
      saveData();
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Crop record not found' });
    }
  });

  app.get('/api/orders/buyer/:userId', (req, res) => res.json(orders.filter(o => o.buyerId === req.params.userId)));
  app.get('/api/orders/farmer/:userId', (req, res) => res.json(orders.filter(o => o.sellerId === req.params.userId)));
  app.post('/api/orders', (req, res) => {
    const order = { ...req.body, id: 'o' + Date.now() };
    orders.push(order);
    saveData();
    res.json(order);
  });

  app.patch('/api/orders/:orderId', (req, res) => {
    const { status } = req.body;
    const orderIndex = orders.findIndex(o => o.id === req.params.orderId);
    if (orderIndex !== -1) {
      orders[orderIndex].status = status;
      saveData();
      res.json(orders[orderIndex]);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  });

  app.get('/api/suggestions/:farmerId', (req, res) => {
    res.json(suggestions.filter(s => s.farmerId === req.params.farmerId));
  });
  app.post('/api/suggestions', (req, res) => {
    const suggestion = { ...req.body, id: 's' + Date.now() };
    suggestions.push(suggestion);
    saveData();
    res.json(suggestion);
  });

  app.get('/api/suggestions/officer/:officerId', (req, res) => {
    res.json(suggestions.filter(s => s.officerId === req.params.officerId));
  });

  app.get('/api/trends/farming', (req, res) => {
    res.json({
      yieldTrends: [
        { month: 'Jan', yield: 45, projection: 48 },
        { month: 'Feb', yield: 52, projection: 50 },
        { month: 'Mar', yield: 48, projection: 55 },
        { month: 'Apr', yield: 61, projection: 58 },
        { month: 'May', yield: 55, projection: 62 },
        { month: 'Jun', yield: 67, projection: 65 },
      ],
      cropDistribution: [
        { name: 'BRRI 100', value: 400 },
        { name: 'Kalonunia', value: 300 },
        { name: 'Aromatic', value: 300 },
      ],
      soilDistribution: [
        { name: 'Loamy', value: farms.filter(f => f.soilType === 'Loamy').length || 10 },
        { name: 'Clayey', value: farms.filter(f => f.soilType === 'Clayey').length || 5 },
        { name: 'Sandy', value: farms.filter(f => f.soilType === 'Sandy').length || 3 },
        { name: 'Silty', value: farms.filter(f => f.soilType === 'Silty').length || 7 },
      ],
      healthScore: 88
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
