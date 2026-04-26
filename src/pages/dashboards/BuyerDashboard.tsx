import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { Order } from '../../types';
import { Package, Truck, CheckCircle2, Clock, MapPin, ExternalLink, Banknote, ArrowRight } from 'lucide-react';
import { formatCurrency, cn } from '../../lib/utils';
import { motion } from 'motion/react';
import { Routes, Route, Link } from 'react-router-dom';

export default function BuyerDashboard() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<BuyerOverview />} />
        <Route path="/orders" element={<BuyerOrders />} />
      </Routes>
    </DashboardLayout>
  );
}

function BuyerOverview() {
  const { profile, user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      dbService.getBuyerOrders(user.uid).then(res => {
        setOrders(res);
        setLoading(false);
      });
    }
  }, [user]);

  const stats = [
    { label: 'Active Orders', value: orders.filter(o => o.status === 'pending' || o.status === 'shipped').length, icon: <Clock size={20} className="text-orange-600" />, bg: 'bg-orange-50' },
    { label: 'Completed', value: orders.filter(o => o.status === 'delivered').length, icon: <CheckCircle2 size={20} className="text-green-600" />, bg: 'bg-green-50' },
    { label: 'Total Spent', value: formatCurrency(orders.reduce((acc, o) => acc + o.totalPrice, 0)), icon: <Banknote size={20} className="text-blue-600" />, bg: 'bg-blue-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
         <h1 className="text-3xl font-bold text-gray-900">Hello, {profile?.name?.split('@')[0].replace(/Demo |Preview /i, '')}! 👋</h1>
         <p className="text-gray-500 mt-1">Track your orders and explore premium black rice.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center gap-4">
               <div className={`${stat.bg} h-12 w-12 rounded-2xl flex items-center justify-center shrink-0`}>
                  {stat.icon}
               </div>
               <div>
                  <div className="text-xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.label}</div>
               </div>
            </div>
         ))}
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
         <div className="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-sm font-bold text-green-600 hover:underline">View All</Link>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-gray-50 text-gray-400 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                  <tr>
                     <th className="px-8 py-4">Order ID / Date</th>
                     <th className="px-8 py-4">Item</th>
                     <th className="px-8 py-4 text-right">Total</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {orders.slice(0, 5).map((order) => (
                     <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-5">
                           <div className="text-sm font-bold text-gray-900 uppercase">#{order.id?.slice(-6)}</div>
                           <div className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className="px-8 py-5">
                           <div className="text-sm font-bold text-gray-700">{order.productName}</div>
                           <div className="text-xs text-gray-400">Qty: {order.quantity}</div>
                        </td>
                        <td className="px-8 py-5 text-right font-bold text-gray-900">
                           {formatCurrency(order.totalPrice)}
                        </td>
                     </tr>
                  ))}
                  {orders.length === 0 && !loading && (
                     <tr>
                        <td colSpan={3} className="px-8 py-20 text-center">
                           <div className="flex flex-col items-center opacity-30">
                              <Package size={48} className="mb-4" />
                              <p className="text-sm font-bold">No orders found yet.</p>
                           </div>
                        </td>
                     </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>

      {/* Featured Variety Ad */}
      <div className="bg-gradient-to-r from-green-800 to-green-950 rounded-[3rem] p-10 text-white relative overflow-hidden group">
         <div className="relative z-10 md:w-2/3">
            <h3 className="text-3xl font-bold mb-4">Discover Aromatic Black Rice</h3>
            <p className="text-green-100/80 mb-8 leading-relaxed">Sourced directly from the fields of Dinajpur. Known for its distinct nutty flavor and high nutritional value.</p>
            <Link to="/marketplace" className="inline-flex items-center gap-2 bg-white text-green-900 px-8 py-4 rounded-2xl font-bold hover:bg-green-50 transition-all shadow-xl group">
               Shop Variety
               <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
         </div>
         <div className="absolute right-0 bottom-0 top-0 w-1/3 hidden md:block">
            <img src="https://images.unsplash.com/photo-1590483734733-39bc177ba081?q=80&w=2576&auto=format&fit=crop" className="w-full h-full object-cover opacity-40 mix-blend-overlay group-hover:scale-110 transition-transform duration-700" />
         </div>
      </div>
    </div>
  );
}

function BuyerOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      dbService.getBuyerOrders(user.uid).then(res => {
        setOrders(res);
        setLoading(false);
      });
    }
  }, [user]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Your Orders</h1>
        <p className="text-gray-500 mt-1">Track and manage your black rice purchases.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-gray-50 text-gray-400 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                  <tr>
                     <th className="px-8 py-5">Order ID</th>
                     <th className="px-8 py-5">Product</th>
                     <th className="px-8 py-5">Status</th>
                     <th className="px-8 py-5 text-right">Total</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {orders.map((order) => (
                     <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-6">
                           <div className="text-sm font-bold text-gray-900 uppercase">#{order.id?.slice(-6)}</div>
                           <div className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className="px-8 py-6">
                           <div className="text-sm font-bold text-gray-700">{order.productName}</div>
                           <div className="text-xs text-gray-400">Qty: {order.quantity} units</div>
                        </td>
                        <td className="px-8 py-6">
                           <div className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                              order.status === 'pending' ? "bg-orange-100 text-orange-700" :
                              order.status === 'confirmed' ? "bg-blue-100 text-blue-700" :
                              order.status === 'shipped' ? "bg-indigo-100 text-indigo-700" :
                              order.status === 'delivered' ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                           )}>
                              {order.status}
                           </div>
                        </td>
                        <td className="px-8 py-6 text-right font-bold text-gray-900">
                           {formatCurrency(order.totalPrice)}
                        </td>
                     </tr>
                  ))}
                  {orders.length === 0 && !loading && (
                     <tr>
                        <td colSpan={4} className="px-8 py-20 text-center">
                           <div className="flex flex-col items-center opacity-30">
                              <Package size={48} className="mb-4" />
                              <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No orders found</p>
                           </div>
                        </td>
                     </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
}
