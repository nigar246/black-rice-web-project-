import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { 
  Sprout, 
  Trash2,
  Plus, 
  TrendingUp, 
  CloudSun,
  Banknote,
  Package,
  Calendar,
  LayoutDashboard,
  ShoppingCart,
  CheckCircle2,
  PlusCircle,
  Clock,
  MapPin,
  ArrowRight,
  Loader2,
  Edit2,
  X
} from 'lucide-react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { Farm, CropRecord, MarketProduct, Order } from '../../types';
import { motion } from 'motion/react';
import { formatCurrency, cn } from '../../lib/utils';

export default function FarmerDashboard() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<FarmerOverview />} />
        <Route path="/farms" element={<FarmManagement />} />
        <Route path="/crops" element={<CropManagement />} />
        <Route path="/products" element={<MarketManagement />} />
        <Route path="/orders" element={<SalesManagement />} />
      </Routes>
    </DashboardLayout>
  );
}

function FarmerOverview() {
  const { profile } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [lastWeatherUpdate, setLastWeatherUpdate] = useState<Date | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWeather = useCallback(async () => {
    setWeatherLoading(true);
    try {
      const data = await dbService.getWeather();
      setWeather(data);
      setLastWeatherUpdate(new Date());
    } catch (err) {
      console.error("Failed to fetch weather:", err);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile) {
      setLoading(true);
      Promise.all([
        dbService.getFarmerFarms(profile.uid).then(setFarms),
        dbService.getCropRecords(profile.uid).then(setCrops),
        fetchWeather(),
        dbService.getFarmerOrders(profile.uid).then(setOrders),
        dbService.getAllProducts().then(setProducts)
      ]).finally(() => setLoading(false));
    }
  }, [profile, fetchWeather]);

  const activeCrops = crops.filter(c => c.status === 'growing');
  const harvestedCrops = crops.filter(c => c.status === 'harvested');
  const totalExpenses = crops.reduce((acc, curr) => acc + curr.expenses, 0);
  const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((acc, curr) => acc + curr.totalPrice, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending');
  
  // Use products for "Live Market Feed"
  const marketFeed = products.slice(0, 3).map(p => ({
    name: p.name,
    price: formatCurrency(p.price),
    trend: Math.random() > 0.5 ? 'up' : 'stable'
  }));

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="animate-spin text-green-600" size={48} />
        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Syncing farm data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assalamu Alaikum, {profile?.name?.split('@')[0].replace(/Demo |Preview /i, '')}! 👋</h1>
          <p className="text-gray-500 mt-1">Here's what's happening on your farms today.</p>
        </div>
        <div className="hidden md:block">
           <div className="bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">System Online</span>
           </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard 
          icon={<MapPin className="text-gray-600" />} 
          label="Total Farms" 
          value={farms.length.toString()} 
          sub={farms.length === 1 ? "1 Property" : `${farms.length} Properties`}
          color="bg-gray-50"
        />
        <StatCard 
          icon={<Sprout className="text-green-600" />} 
          label="Active Crops" 
          value={activeCrops.length.toString()} 
          sub={activeCrops.length > 0 ? "Growing healthy" : "Ready to plant"}
          color="bg-green-50"
        />
        <StatCard 
          icon={<Banknote className="text-blue-600" />} 
          label="Total Expenses" 
          value={formatCurrency(totalExpenses)} 
          sub={`${crops.length} Total Cycles`}
          color="bg-blue-50"
        />
        <StatCard 
          icon={<TrendingUp className="text-purple-600" />} 
          label="Total Revenue" 
          value={formatCurrency(totalRevenue)} 
          sub={`${orders.length} orders total`} 
          color="bg-purple-50"
        />
        <StatCard 
          icon={<CloudSun className="text-orange-600" />} 
          label="Weather" 
          value={weather ? `${weather.temp}°C` : "N/A"} 
          sub={weather ? weather.condition : "No data"} 
          color="bg-orange-50"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Crops & Sales */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Your Crops</h2>
              <div className="flex gap-4">
                <Link to="/dashboard/farms" className="text-gray-400 text-sm font-bold flex items-center gap-1 hover:text-green-600 transition-colors">
                  <MapPin size={14} /> Manage Farms
                </Link>
                <Link to="/dashboard/crops" className="text-green-600 text-sm font-bold flex items-center gap-1 hover:underline">
                  View All <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            
            <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Farm</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Expenses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {crops.slice(0, 5).map((crop) => (
                    <tr key={crop.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-sm text-blue-900">{crop.type}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {farms.find(f => f.id === crop.farmId)?.name || '...'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                          crop.status === 'growing' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                        )}>
                          {crop.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-sm text-gray-900 text-right">{formatCurrency(crop.expenses)}</td>
                    </tr>
                  ))}
                  {crops.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center">
                        <Sprout size={48} className="mx-auto text-gray-200 mb-4" />
                        <div className="text-gray-400 text-sm font-bold uppercase tracking-widest">No crop records found</div>
                        <Link to="/dashboard/crops" className="mt-4 inline-block bg-green-600 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-green-700 transition-all">
                           Add First Crop
                        </Link>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Sales Section */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Recent Sales</h2>
              <Link to="/dashboard/orders" className="text-green-600 text-sm font-bold flex items-center gap-1 hover:underline">
                View All Orders <ArrowRight size={14} />
              </Link>
            </div>
            <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                           <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Product</th>
                           <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Quantity</th>
                           <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Status</th>
                           <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Revenue</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {orders.slice(0, 5).map((order) => (
                           <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-6 py-4">
                                 <div className="font-bold text-sm text-gray-900">{order.productName}</div>
                                 <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">{new Date(order.createdAt).toLocaleDateString()}</div>
                              </td>
                              <td className="px-6 py-4 text-center text-sm font-medium text-gray-600">
                                 {order.quantity} units
                              </td>
                              <td className="px-6 py-4 text-center">
                                 <span className={cn(
                                   "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                   order.status === 'pending' ? "bg-orange-100 text-orange-700" :
                                   order.status === 'delivered' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                                 )}>
                                   {order.status}
                                 </span>
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-gray-900 text-sm">{formatCurrency(order.totalPrice)}</td>
                           </tr>
                        ))}
                        {orders.length === 0 && (
                           <tr>
                              <td colSpan={4} className="px-6 py-12 text-center text-gray-300 text-sm italic">
                                 No recent sales found.
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
          </div>
        </div>

        {/* Sidebar Mini-tools */}
        <div className="space-y-6">
           {/* Weather Mini-card */}
           <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="font-bold text-gray-900">Live Weather</h3>
                 <button 
                  onClick={fetchWeather}
                  disabled={weatherLoading}
                  className={cn(
                    "text-[10px] font-bold text-green-600 uppercase tracking-widest hover:underline flex items-center gap-1",
                    weatherLoading && "opacity-50 cursor-not-allowed"
                  )}
                 >
                   {weatherLoading ? "Syncing..." : "Refresh"}
                   <div className={cn("h-1.5 w-1.5 rounded-full bg-green-500", !weatherLoading && "animate-pulse")} />
                 </button>
              </div>
              {weather ? (
                <div className="space-y-6">
                   <div className="flex items-center gap-4">
                      <div className="text-4xl font-black text-gray-900">{weather.temp}°</div>
                      <div>
                         <div className="text-sm font-bold text-gray-900">{weather.condition}</div>
                         <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                           {profile?.location || "Sylhet"}, Bangladesh
                         </div>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 p-3 rounded-2xl">
                         <div className="text-[8px] font-bold text-blue-400 uppercase tracking-widest mb-1">Humidity</div>
                         <div className="text-sm font-bold text-blue-900">{weather.humidity}</div>
                      </div>
                      <div className="bg-orange-50 p-3 rounded-2xl">
                         <div className="text-[8px] font-bold text-orange-400 uppercase tracking-widest mb-1">Wind Speed</div>
                         <div className="text-sm font-bold text-orange-900">{weather.wind}</div>
                      </div>
                   </div>
                   <div className="p-4 bg-gray-50 rounded-2xl flex flex-col gap-1">
                      <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 flex justify-between">
                        <span>Advisory</span>
                        {lastWeatherUpdate && (
                          <span className="font-normal normal-case">Updated {lastWeatherUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 leading-relaxed italic">
                         "Advice: {weather.forecast}"
                      </p>
                   </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-gray-400 font-bold uppercase tracking-widest">Loading Satellite...</div>
              )}
           </div>

           {/* Pending Actions */}
           <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-6">Queue Alerts</h3>
              <div className="space-y-4">
                 {pendingOrders.length > 0 && (
                   <Link to="/dashboard/orders" className="flex items-center gap-4 p-4 bg-orange-50 rounded-2xl group transition-all hover:bg-orange-100">
                      <div className="p-2 bg-white rounded-xl text-orange-600 shadow-sm transition-transform group-hover:scale-110">
                        <ShoppingCart size={18} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-orange-900">{pendingOrders.length} Pending Orders</div>
                        <div className="text-[10px] text-orange-600 font-medium">Attention required</div>
                      </div>
                   </Link>
                 )}
                 {activeCrops.length === 0 && (
                   <Link to="/dashboard/crops" className="flex items-center gap-4 p-4 bg-blue-50 rounded-2xl group transition-all hover:bg-blue-100">
                      <div className="p-2 bg-white rounded-xl text-blue-600 shadow-sm transition-transform group-hover:scale-110">
                        <PlusCircle size={18} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-blue-900">No active cycles</div>
                        <div className="text-[10px] text-blue-600 font-medium">Start planting today</div>
                      </div>
                   </Link>
                 )}
                 {pendingOrders.length === 0 && activeCrops.length > 0 && (
                    <div className="flex items-center gap-4 p-4 bg-green-50 rounded-2xl">
                      <div className="p-2 bg-white rounded-xl text-green-600 shadow-sm">
                        <CheckCircle2 size={18} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-green-900">All caught up</div>
                        <div className="text-[10px] text-green-600 font-medium">Everything is on track</div>
                      </div>
                    </div>
                 )}
              </div>
           </div>

           <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-6">Market Prices (per KG)</h3>
              <div className="space-y-4">
                {marketFeed.length > 0 ? marketFeed.map((item, i) => (
                  <div key={i} className="flex justify-between items-center group cursor-default">
                    <div className="text-sm font-medium text-gray-700 transition-colors group-hover:text-green-600">{item.name}</div>
                    <div className="text-sm font-bold text-gray-900">{item.price}</div>
                  </div>
                )) : (
                  <div className="text-center py-4 text-xs text-gray-400 font-bold tracking-widest uppercase">Fetching live pool...</div>
                )}
              </div>
              <Link to="/marketplace" className="w-full mt-6 py-3 rounded-2xl bg-gray-50 text-gray-600 font-bold text-sm hover:bg-gray-100 transition-all flex items-center justify-center">
                Full Market Outlook
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode, label: string, value: string, sub: string, color: string }) {
  return (
    <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col gap-4">
      <div className={`${color} w-12 h-12 rounded-2xl flex items-center justify-center`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        <div className="text-sm font-medium text-gray-600">{label}</div>
        <div className="text-[10px] items-center gap-1 mt-1 text-gray-400 font-bold uppercase tracking-widest">{sub}</div>
      </div>
    </div>
  );
}

// Sub-page: Farm Management
function FarmManagement() {
  const { profile } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [form, setForm] = useState<Partial<Farm>>({
    name: '',
    location: '',
    landSize: 0,
    soilType: 'Loamy'
  });

  const fetchFarms = useCallback(async () => {
    if (!profile) return;
    try {
      const data = await dbService.getFarmerFarms(profile.uid);
      setFarms(data);
    } catch (err: any) {
      console.error("Fetch farms failed:", err);
    }
  }, [profile]);

  useEffect(() => {
    fetchFarms();
  }, [fetchFarms]);

  const resetForm = () => {
    setForm({ name: '', location: '', landSize: 0, soilType: 'Loamy' });
    setIsAdding(false);
    setEditingFarm(null);
  };

  const handleEdit = (farm: Farm) => {
    setEditingFarm(farm);
    setForm({
      name: farm.name,
      location: farm.location,
      landSize: farm.landSize,
      soilType: farm.soilType
    });
    setIsAdding(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (editingFarm) {
      await dbService.updateFarm(editingFarm.id, form);
    } else {
      await dbService.addFarm({
        ...form as Farm,
        ownerId: profile.uid
      });
    }
    
    resetForm();
    fetchFarms();
  };

  const handleDelete = async (id: string) => {
    // For now removing the prompt as it might be blocked in some environments
    // Usually we would use a custom modal for this
    try {
      await dbService.deleteFarm(id);
      fetchFarms();
    } catch (err: any) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Farm Management</h1>
          <p className="text-gray-500 mt-1">Manage your land and farm properties.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-green-700 transition-all shadow-xl shadow-green-100"
        >
          <Plus size={18} />
          New Farm
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {farms.map(farm => (
          <div key={farm.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
             <MapPin className="absolute -top-4 -right-4 h-24 w-24 text-green-50 opacity-10 group-hover:scale-125 transition-transform duration-700" />
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{farm.name}</h3>
                      <p className="text-sm text-gray-500">{farm.location}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                   <button 
                    onClick={() => handleEdit(farm)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                    title="Edit Farm"
                  >
                     <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => handleDelete(farm.id)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                    title="Remove Farm"
                  >
                     <Trash2 size={18} />
                  </button>
                </div>
             </div>

             <div className="flex items-center justify-between mt-4 py-4 border-t border-gray-50">
                <div className="flex gap-6">
                   <div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Land Size</div>
                      <div className="text-sm font-bold text-gray-900">{farm.landSize} Acres</div>
                   </div>
                   <div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Soil Type</div>
                      <div className="text-sm font-bold text-green-600">{farm.soilType}</div>
                   </div>
                </div>
             </div>

             <div className="mt-4 p-4 bg-gray-50 rounded-2xl">
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                   <Sprout size={10} className="text-green-600" /> Black Rice Suitability
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed italic">
                   {farm.soilType === 'Loamy' && "Premium condition. Loamy soil provides ideal drainage and nutrient uptake for BRRI 100."}
                   {farm.soilType === 'Clayey' && "High water retention is great, but ensure deep tilling to prevent root compaction."}
                   {farm.soilType === 'Sandy' && "Drains quickly. Increase organic fertilizer (Compost) and monitor moisture levels daily."}
                   {farm.soilType === 'Silty' && "Naturally fertile. Best results with consistent nitrogen levels. Watch for surface crusting."}
                </p>
             </div>

          </div>
        ))}
        {farms.length === 0 && (
          <div className="md:col-span-2 py-20 text-center opacity-30 border-2 border-dashed border-gray-200 rounded-[3rem]">
             <MapPin size={48} className="mx-auto mb-4" />
             <p className="text-sm font-bold">No farms registered.</p>
          </div>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
           <div className="absolute inset-0" onClick={resetForm} />
           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
             className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl relative z-10"
           >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">{editingFarm ? 'Edit Farm' : 'Register New Farm'}</h2>
                <button onClick={resetForm} className="p-2 text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Farm Name</label>
                    <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</label>
                        <input type="text" required value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Size (Acres)</label>
                        <input type="number" required value={form.landSize} onChange={e => setForm({...form, landSize: Number(e.target.value)})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                    </div>
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Soil Type</label>
                    <select value={form.soilType} onChange={e => setForm({...form, soilType: e.target.value})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all cursor-pointer appearance-none">
                       <option value="Loamy">Loamy</option>
                       <option value="Clayey">Clayey</option>
                       <option value="Sandy">Sandy</option>
                       <option value="Silty">Silty</option>
                    </select>
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button type="button" onClick={resetForm} className="flex-1 py-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Cancel</button>
                    <button className="flex-[2] bg-green-600 text-white font-bold py-4 rounded-2xl hover:bg-green-700 shadow-xl shadow-green-100 transition-all">
                      {editingFarm ? 'Save Changes' : 'Register'}
                    </button>
                 </div>
              </form>
           </motion.div>
        </div>
      )}
    </div>
  );
}

// Sub-page: Crop Management
function CropManagement() {
  const { profile } = useAuth();
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingCrop, setEditingCrop] = useState<CropRecord | null>(null);
  const [form, setForm] = useState<Partial<CropRecord>>({
    type: 'Black Rice BRRI 100',
    plantingDate: new Date().toISOString().split('T')[0],
    expenses: 0,
    status: 'growing',
    farmId: ''
  });

  const fetchData = () => {
    if (profile) {
      dbService.getCropRecords(profile.uid).then(setCrops);
      dbService.getFarmerFarms(profile.uid).then(setFarms);
    }
  };

  useEffect(fetchData, [profile]);

  const handleEdit = (crop: CropRecord) => {
    setEditingCrop(crop);
    setForm(crop);
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await dbService.deleteCropRecord(id);
      fetchData();
    } catch (err: any) {
      console.error("Delete failed:", err);
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingCrop(null);
    setForm({
      type: 'Black Rice BRRI 100',
      plantingDate: new Date().toISOString().split('T')[0],
      expenses: 0,
      status: 'growing',
      farmId: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (editingCrop) {
      await dbService.updateCropRecord(editingCrop.id, form);
    } else {
      await dbService.addCropRecord({
        ...form as CropRecord,
        farmerId: profile.uid,
        farmId: form.farmId || (farms[0]?.id || 'default-farm')
      });
    }

    resetForm();
    fetchData();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Crop Management</h1>
          <p className="text-gray-500 mt-1">Track your planting cycles and expenses.</p>
        </div>
        <div className="flex gap-4">
           <Link to="/dashboard/farms" className="bg-white text-gray-600 px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 border border-gray-100 hover:bg-gray-50 transition-all">
             Manage Farms
           </Link>
            <button 
              onClick={() => setIsAdding(true)}
              disabled={farms.length === 0}
              className={`bg-green-600 text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all shadow-xl shadow-green-100 ${farms.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'}`}
              title={farms.length === 0 ? "Register a farm first" : "Add new crop record"}
            >
              <Plus size={18} />
              New Record
            </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Crop Variety</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Farm</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Expenses</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Status</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {crops.map((crop) => (
              <tr key={crop.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-5">
                   <div className="font-bold text-gray-900">{crop.type}</div>
                   <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Planted: {crop.plantingDate}</div>
                </td>
                <td className="px-8 py-5 text-sm text-gray-600">
                   {farms.find(f => f.id === crop.farmId)?.name || 'Default Farm'}
                </td>
                <td className="px-8 py-5 text-right font-bold text-gray-900">{formatCurrency(crop.expenses)}</td>
                <td className="px-8 py-5 text-center">
                   <span className={cn(
                     "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                     crop.status === 'growing' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                   )}>
                     {crop.status}
                   </span>
                </td>
                <td className="px-8 py-5 text-center">
                   <div className="flex justify-center gap-2">
                     <button 
                       onClick={() => handleEdit(crop)}
                       className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                       title="Edit Record"
                     >
                       <Edit2 size={16} />
                     </button>
                     <button 
                       onClick={() => handleDelete(crop.id)}
                       className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                       title="Cancel Record"
                     >
                       <Trash2 size={16} />
                     </button>
                   </div>
                </td>
              </tr>
            ))}
            {crops.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center opacity-30">
                   <Sprout size={48} className="mx-auto mb-4" />
                   <p className="text-sm font-bold">No records yet.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
           <div className="absolute inset-0" onClick={resetForm} />
           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
             className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh] relative z-10"
           >
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-bold">{editingCrop ? 'Edit Record' : 'New Planting Cycle'}</h2>
                 <button onClick={resetForm} className="p-2 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                 </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select Farm</label>
                    <select 
                      required
                      value={form.farmId}
                      onChange={e => setForm({...form, farmId: e.target.value})}
                      className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all appearance-none cursor-pointer"
                    >
                       <option value="">Choose a farm...</option>
                       {farms.map(f => (
                         <option key={f.id} value={f.id}>{f.name}</option>
                       ))}
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Rice Variety</label>
                    <input 
                      type="text" 
                      required
                      value={form.type}
                      onChange={e => setForm({...form, type: e.target.value})}
                      className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all"
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Planting Date</label>
                    <input 
                      type="date" 
                      required
                      value={form.plantingDate}
                      onChange={e => setForm({...form, plantingDate: e.target.value})}
                      className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all"
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Initial Expenses (৳)</label>
                    <input 
                      type="number" 
                      required
                      value={form.expenses}
                      onChange={e => setForm({...form, expenses: Number(e.target.value)})}
                      className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all"
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</label>
                    <select 
                      required
                      value={form.status}
                      onChange={e => setForm({...form, status: e.target.value as any})}
                      className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all appearance-none cursor-pointer"
                    >
                       <option value="growing">Growing</option>
                       <option value="harvested">Harvested</option>
                    </select>
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button type="button" onClick={resetForm} className="flex-1 py-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Cancel</button>
                    <button className="flex-[2] bg-green-600 text-white font-bold py-4 rounded-2xl hover:bg-green-700 shadow-xl shadow-green-100 transition-all">
                      {editingCrop ? 'Save Changes' : 'Save Record'}
                    </button>
                 </div>
              </form>
           </motion.div>
        </div>
      )}
    </div>
  );
}
function MarketManagement() {
  const { profile } = useAuth();
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MarketProduct | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const initialForm = {
    name: 'Premium Black Rice (BRRI 100)',
    price: 150,
    stock: 50,
    unit: 'kg',
    description: 'High quality organic black rice, freshly harvested.',
    thumbnail: 'https://images.unsplash.com/photo-1590483734733-39bc177ba081?q=80&w=2000&auto=format&fit=crop'
  };

  const [form, setForm] = useState<Partial<MarketProduct>>(initialForm);

  const fetchProducts = async () => {
    if (!profile) return;
    const allDocs = await dbService.getAllProducts();
    setProducts(allDocs.filter(p => p.farmerId === profile.uid));
  };

  useEffect(() => { fetchProducts(); }, [profile]);

  const resetForm = () => {
    setIsAdding(false);
    setEditingProduct(null);
    setForm(initialForm);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setForm(initialForm);
    setIsAdding(true);
  };

  const handleEdit = (product: MarketProduct) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      price: product.price,
      stock: product.stock,
      unit: product.unit,
      description: product.description,
      thumbnail: product.thumbnail
    });
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await dbService.deleteProduct(id);
      fetchProducts();
    } catch (err: any) {
      console.error("Delete failed:", err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, thumbnail: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    try {
      if (editingProduct) {
        await dbService.updateProduct(editingProduct.id, form);
        setStatusMessage({ type: 'success', text: 'Listing updated successfully!' });
      } else {
        await dbService.addProduct({
          ...form as MarketProduct,
          farmerId: profile.uid,
          farmerName: profile.name
        });
        setStatusMessage({ type: 'success', text: 'Listing published successfully!' });
      }
      
      resetForm();
      fetchProducts();
      // Auto-hide status
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Action failed. Please try again.' });
    }
  };

  return (
    <div className="space-y-8">
      {statusMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "fixed top-24 right-8 z-[100] px-6 py-4 rounded-2xl font-bold shadow-2xl flex items-center gap-3",
            statusMessage.type === 'success' ? "bg-green-600 text-white" : "bg-red-600 text-white"
          )}
        >
          {statusMessage.type === 'success' ? <CheckCircle2 size={20} /> : <X size={20} />}
          {statusMessage.text}
        </motion.div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Your Marketplace</h1>
          <p className="text-gray-500 mt-1">List your products for buyers to see.</p>
        </div>
        <button 
          onClick={handleAdd}
          className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-green-700 transition-all shadow-xl shadow-green-100"
        >
          <Plus size={18} />
          Add Listing
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         {products.map(p => (
           <div key={p.id} className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm flex flex-col">
              <div className="h-40 w-full overflow-hidden relative">
                <img src={p.thumbnail} className="h-full w-full object-cover transition-transform duration-700 hover:scale-110" alt={p.name} />
                <div className="absolute top-4 right-4 flex gap-2">
                   <button 
                    onClick={() => handleEdit(p)}
                    className="p-2 bg-white/90 backdrop-blur-sm text-blue-600 rounded-xl hover:bg-white transition-all shadow-sm"
                    title="Edit Listing"
                  >
                     <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(p.id)}
                    className="p-2 bg-white/90 backdrop-blur-sm text-red-600 rounded-xl hover:bg-white transition-all shadow-sm"
                    title="Delete Listing"
                  >
                     <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                 <h3 className="font-bold text-gray-900 line-clamp-1">{p.name}</h3>
                 <div className="text-sm text-gray-500 mt-1">{p.stock} {p.unit} in stock</div>
                 <div className="mt-4 flex justify-between items-end pt-4 border-t border-gray-50">
                    <div className="text-xl font-bold text-green-600">{formatCurrency(p.price)}<span className="text-xs text-gray-400">/{p.unit}</span></div>
                    <div className="text-[10px] uppercase font-bold text-gray-300 tracking-widest">Active</div>
                 </div>
              </div>
           </div>
         ))}
         {products.length === 0 && (
           <div className="md:col-span-3 py-20 text-center opacity-30 border-2 border-dashed border-gray-200 rounded-[3rem]">
              <Package size={48} className="mx-auto mb-4" />
              <p className="text-sm font-bold">No products listed.</p>
           </div>
         )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
           <div className="absolute inset-0" onClick={resetForm} />
           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
             className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh] relative z-10"
           >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">{editingProduct ? 'Edit Listing' : 'Create Listing'}</h2>
                <button onClick={resetForm} className="p-2 text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Product Image</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2 h-32 w-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer overflow-hidden group transition-all hover:border-green-400"
                    >
                      {form.thumbnail ? (
                        <img src={form.thumbnail} className="h-full w-full object-cover" />
                      ) : (
                        <>
                          <Plus className="text-gray-300 group-hover:text-green-500 transition-colors" />
                          <span className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-widest">Upload Photo</span>
                        </>
                      )}
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                 </div>

                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Product Name</label>
                    <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Price (৳)</label>
                      <input type="number" required value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stock</label>
                      <input type="number" required value={form.stock} onChange={e => setForm({...form, stock: Number(e.target.value)})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Unit (e.g. kg)</label>
                      <input type="text" required value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all" />
                    </div>
                 </div>
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Description</label>
                    <textarea required rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full mt-2 bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 rounded-2xl text-sm outline-none transition-all resize-none" />
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button type="button" onClick={resetForm} className="flex-1 py-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Cancel</button>
                    <button className="flex-[2] bg-green-600 text-white font-bold py-4 rounded-2xl hover:bg-green-700 shadow-xl shadow-green-100 transition-all">
                      {editingProduct ? 'Update Listing' : 'Publish Listing'}
                    </button>
                 </div>
              </form>
           </motion.div>
        </div>
      )}
    </div>
  );
}

function SalesManagement() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);

  const fetchOrders = () => {
    if (user) dbService.getFarmerOrders(user.uid).then(setOrders);
  };

  useEffect(fetchOrders, [user]);

  const updateStatus = async (orderId: string, status: string) => {
    await dbService.updateOrderStatus(orderId, status as any);
    fetchOrders();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sales & Orders</h1>
        <p className="text-gray-500 mt-1">Manage incoming orders from buyers.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Product</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Qty</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
              <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-5">
                   <div className="font-bold text-gray-900">{order.productName}</div>
                   <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{new Date(order.createdAt).toLocaleDateString()}</div>
                </td>
                <td className="px-8 py-5 text-sm text-gray-600">{order.quantity} units</td>
                <td className="px-8 py-5">
                   <span className={cn(
                     "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                     order.status === 'pending' ? "bg-orange-100 text-orange-700" :
                     order.status === 'confirmed' ? "bg-blue-100 text-blue-700" :
                     order.status === 'shipped' ? "bg-indigo-100 text-indigo-700" : "bg-green-100 text-green-700"
                   )}>
                     {order.status}
                   </span>
                </td>
                <td className="px-8 py-5 text-right space-x-2">
                   {order.status === 'pending' && (
                     <button onClick={() => updateStatus(order.id, 'confirmed')} className="text-[10px] font-bold text-white bg-blue-600 px-3 py-2 rounded-xl">Confirm</button>
                   )}
                   {order.status === 'confirmed' && (
                     <button onClick={() => updateStatus(order.id, 'shipped')} className="text-[10px] font-bold text-white bg-indigo-600 px-3 py-2 rounded-xl">Ship</button>
                   )}
                   {order.status === 'shipped' && (
                     <button onClick={() => updateStatus(order.id, 'delivered')} className="text-[10px] font-bold text-white bg-green-600 px-3 py-2 rounded-xl">Delivered</button>
                   )}
                   <span className="font-bold text-sm text-gray-900 block mt-1">{formatCurrency(order.totalPrice)}</span>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={4} className="px-8 py-20 text-center opacity-30">
                   <ShoppingCart size={48} className="mx-auto mb-4" />
                   <p className="text-sm font-bold">No orders yet.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

