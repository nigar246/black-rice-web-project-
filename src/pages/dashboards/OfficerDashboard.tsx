import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { 
  BarChart3, 
  Map, 
  MessagesSquare, 
  Users, 
  TrendingUp,
  ArrowUpRight,
  Send,
  Loader2,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { UserProfile, Suggestion } from '../../types';
import { cn } from '../../lib/utils';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart as RePieChart,
  Pie
} from 'recharts';

import { Routes, Route, Link } from 'react-router-dom';

import SylhetMap from '../../components/SylhetMap';

export default function OfficerDashboard() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<OfficerOverview />} />
        <Route path="/trends" element={<OfficerTrends />} />
        <Route path="/feedback" element={<OfficerFeedback />} />
      </Routes>
    </DashboardLayout>
  );
}

function OfficerOverview() {
  const { profile, user } = useAuth();
  const [farmers, setFarmers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState('');
  const [sending, setSending] = useState(false);
  const [trendData, setTrendData] = useState<any>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/api/users');
      const allUsers = await res.json();
      setFarmers(Array.isArray(allUsers) ? allUsers.filter((u: any) => u.role === 'farmer') : []);
      
      const sData = await dbService.getSystemStats();
      setStats(sData);

      const tRes = await fetch('/api/trends/farming');
      if (tRes.ok) {
        const tData = await tRes.json();
        setTrendData(tData);
      }
    };
    fetchData();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message || !selectedFarmer) return;
    setSending(true);
    try {
      const res = await fetch('/api/suggestions', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          officerId: user?.uid,
          officerName: profile?.name?.split('@')[0].replace(/Demo |Preview /i, ''),
          farmerId: selectedFarmer,
          message: message,
          timestamp: new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error();
      setMessage('');
      showNotification("Advice sent successfully!");
    } catch (err) {
      showNotification("Failed to send advisory.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Regional Overview</h1>
        <p className="text-gray-500 mt-1">Real-time data from Sylhet division farms and market activities.</p>
      </div>

      {notification && (
        <div className="fixed top-24 right-8 z-50 bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold text-xs animate-in slide-in-from-right-4 duration-300 flex items-center gap-2">
          {notification.includes('Failed') ? <AlertCircle size={14} className="text-red-400" /> : <CheckCircle2 size={14} className="text-green-400" />}
          {notification}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <OfficerStat label="Target Farmers" value={(stats?.totalFarmers ?? 0).toString()} trend="+12% this month" icon={<Users size={24} className="text-blue-600" />} color="bg-blue-50" />
         <OfficerStat label="Active Crops" value={(stats?.activeCrops ?? 0).toString()} trend="Harvesting soon" icon={<TrendingUp size={24} className="text-green-600" />} color="bg-green-50" />
         <OfficerStat label="Market Expansion" value={`৳ ${(stats?.marketVolume || 0).toLocaleString()}`} trend="Stable growth" icon={<BarChart3 size={24} className="text-purple-600" />} color="bg-purple-50" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-8">
             <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h3 className="font-bold text-xl">Yield Performance</h3>
                    <p className="text-xs font-medium text-gray-400 mt-1">Comparison of actual yield vs projections (Metric Tons)</p>
                  </div>
                  <Link to="/dashboard/trends" className="text-blue-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline">Full Analytics</Link>
                </div>
                
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData?.yieldTrends || []}>
                      <defs>
                        <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                      />
                      <Area type="monotone" dataKey="yield" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorYield)" />
                      <Area type="monotone" dataKey="projection" stroke="#10b981" strokeWidth={3} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorProj)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
             </div>

             <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                   <h3 className="font-bold text-lg">Connected Farmers</h3>
                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 py-1 bg-gray-50 rounded-full">{farmers.length} Registered</span>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] border-b border-gray-100">
                         <tr>
                            <th className="px-8 py-4">Farmer</th>
                            <th className="px-8 py-4">Region</th>
                            <th className="px-8 py-4">Farms</th>
                            <th className="px-8 py-4">Status</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {farmers.slice(0, 5).map(f => (
                           <tr key={f.uid} className="hover:bg-gray-50/50 transition-colors">
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-3">
                                   <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                                      {f.name[0]}
                                   </div>
                                   <span className="text-sm font-bold text-gray-900">{f.name}</span>
                                </div>
                             </td>
                             <td className="px-8 py-6 text-sm text-gray-500 font-medium">{f.location || 'Sylhet'}</td>
                             <td className="px-8 py-6 text-sm text-gray-900 font-bold">1 Active</td>
                             <td className="px-8 py-6">
                                <span className={cn(
                                   "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
                                   f.isVerified ? "text-green-600 bg-green-50" : "text-amber-600 bg-amber-50"
                                )}>
                                   {f.isVerified ? 'Verified' : 'Pending'}
                                </span>
                             </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
         </div>

         <div className="space-y-8">
            <div className="bg-blue-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-blue-100 relative overflow-hidden group">
               <div className="absolute -top-10 -right-10 h-40 w-40 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700" />
               <MessagesSquare className="absolute -top-6 -right-6 h-32 w-32 opacity-10" />
               <h3 className="text-2xl font-bold mb-6">Dispatch Advisory</h3>
               <form onSubmit={handleSend} className="space-y-6">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Target Farmer</label>
                    <div className="relative">
                      <select 
                        required
                        value={selectedFarmer}
                        onChange={e => setSelectedFarmer(e.target.value)}
                        className="w-full mt-2 bg-white/10 border border-white/20 rounded-2xl p-4 outline-none text-sm text-white appearance-none cursor-pointer hover:bg-white/15 transition-colors"
                      >
                         <option value="" className="text-gray-900">Select a farmer</option>
                         {farmers.map(f => <option key={f.uid} value={f.uid} className="text-gray-900">{f.name}</option>)}
                      </select>
                      <Users className="absolute right-4 top-1/2 -translate-y-1/2 mt-1 pointer-events-none opacity-40" size={18} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Insight / Action Plan</label>
                    <textarea 
                      required
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      rows={4}
                      placeholder="e.g. Unusual rain predicted for next 48h. Clear drainage canals in Sector 4 immediately."
                      className="w-full mt-2 bg-white/10 border border-white/20 rounded-2xl p-4 outline-none text-sm text-white placeholder:text-blue-200 resize-none hover:bg-white/15 transition-colors"
                    />
                  </div>
                  <button 
                    disabled={sending}
                    className="w-full bg-white text-blue-600 font-bold py-5 rounded-2xl hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-700/20 active:scale-95"
                  >
                     {sending ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                     {sending ? "Sending..." : "Send Advice"}
                  </button>
               </form>
            </div>

            <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-gray-200">
               <div className="flex items-center gap-3 mb-6">
                  <TrendingUp className="text-green-500" size={24} />
                  <h3 className="text-xl font-bold">Climate Watch</h3>
               </div>
               <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                     <div>
                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Humidity</div>
                        <div className="text-lg font-bold">78% <span className="text-[10px] text-red-500 font-bold tracking-tight">High</span></div>
                     </div>
                     <div className="h-10 w-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500">
                        <AlertCircle size={20} />
                     </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                     <div>
                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Soil Moisture</div>
                        <div className="text-lg font-bold">62% <span className="text-[10px] text-green-500 font-bold tracking-tight">Optimal</span></div>
                     </div>
                     <div className="h-10 w-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500">
                        <CheckCircle2 size={20} />
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-blue-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-blue-100">
               <div className="flex items-center gap-3 mb-6">
                  <Map className="opacity-40" size={24} />
                  <h3 className="text-xl font-bold italic tracking-tight">Division Map</h3>
               </div>
               <SylhetMap />
            </div>
         </div>
      </div>
    </div>
  );
}

function OfficerTrends() {
  const [trends, setTrends] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/trends/farming')
      .then(res => res.json())
      .then(data => {
        setTrends(data);
        setLoading(false);
      });
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

  const handleDownload = () => {
    if (!trends) return;
    const headers = ['Month', 'Actual Yield (tons)', 'Projected Yield (tons)'];
    const rows = trends.yieldTrends.map((t: any) => [t.month, t.yield, t.projection]);
    
    let csvContent = "Farming Performance Report\n";
    csvContent += "Generated on: " + new Date().toLocaleString() + "\n\n";
    csvContent += "Analysis Summary:\n";
    csvContent += "Current data indicates a 14% increase in the adoption of BRRI 100 seedlings. However, soil moisture levels are trending 5% lower than seasonal averages. Focus for the next quarter should be on irrigation management and organic pest control.\n\n";
    csvContent += headers.join(",") + "\n";
    csvContent += rows.map((e: any) => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `farming_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (loading) return (
    <div className="h-96 flex items-center justify-center">
       <Loader2 className="animate-spin text-blue-600" size={48} />
    </div>
  );

  return (
    <div className="space-y-8">
       <div className="bg-white p-12 rounded-[3.5rem] border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 mb-10">
             <div className="h-16 w-16 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600">
                <BarChart3 size={32} />
             </div>
             <div>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Historical Data Analysis</h2>
                <p className="text-gray-500 mt-1">Detailed performance tracking for black rice variations in Sylhet.</p>
             </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
             <div className="space-y-6">
                <h4 className="font-bold text-gray-900 flex items-center gap-2">
                   <TrendingUp className="text-green-600" size={18} />
                   Yield vs Projection
                </h4>
                <div className="h-80 bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100 overflow-hidden">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trends.yieldTrends}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" strokeOpacity={0.3} />
                         <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                         <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                         <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                         <Bar dataKey="yield" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                         <Bar dataKey="projection" fill="#e2e8f0" radius={[6, 6, 0, 0]} />
                      </BarChart>
                   </ResponsiveContainer>
                </div>
             </div>              <div className="space-y-6">
                <h4 className="font-bold text-gray-900 flex items-center gap-2">
                   <BarChart3 size={18} className="text-blue-600" />
                   Crop Distribution
                </h4>
                <div className="h-80 bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100 flex items-center justify-center">
                   <ResponsiveContainer width="100%" height={250}>
                      <RePieChart>
                         <Pie
                            data={trends?.cropDistribution || []}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                         >
                            {(trends?.cropDistribution || []).map((entry: any, index: number) => (
                               <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                         </Pie>
                         <Tooltip />
                      </RePieChart>
                   </ResponsiveContainer>
                   <div className="space-y-4">
                      {(trends?.cropDistribution || []).map((item: any, i: number) => (
                        <div key={i} className="flex items-center gap-3">
                           <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{item.name}</span>
                        </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="space-y-6">
                <h4 className="font-bold text-gray-900 flex items-center gap-2">
                   <Sprout size={18} className="text-green-600" />
                   Soil Quality Distribution
                </h4>
                <div className="h-80 bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100 flex items-center justify-center">
                   <ResponsiveContainer width="100%" height={250}>
                      <RePieChart>
                         <Pie
                            data={trends?.soilDistribution || []}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                         >
                            {(trends?.soilDistribution || []).map((entry: any, index: number) => (
                               <Cell key={`cell-soil-${index}`} fill={['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][index % 4]} />
                            ))}
                         </Pie>
                         <Tooltip />
                      </RePieChart>
                   </ResponsiveContainer>
                   <div className="space-y-4">
                      {(trends?.soilDistribution || []).map((item: any, i: number) => (
                        <div key={i} className="flex items-center gap-3">
                           <div className="h-3 w-3 rounded-full" style={{ backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][i % 4] }} />
                           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{item.name}</span>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
       </div>

       <div className="grid md:grid-cols-4 gap-8">
          <div className="col-span-3 bg-gray-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-12 opacity-5">
                <FileText size={200} />
             </div>
             <h3 className="text-2xl font-bold mb-6">Expert Summary</h3>
             <p className="text-gray-400 leading-relaxed text-lg mb-8">
                Current data indicates a 14% increase in the adoption of BRRI 100 seedlings. 
                However, soil moisture levels are trending 5% lower than seasonal averages. 
                Focus for the next quarter should be on irrigation management and organic pest control.
             </p>
             <div className="flex gap-4">
                <button 
                  onClick={handleDownload}
                  className="bg-white text-gray-900 font-bold px-8 py-4 rounded-2xl hover:bg-gray-100 transition-all flex items-center gap-2"
                >
                   Download Full Report <FileText size={18} />
                </button>
             </div>
          </div>
          <div className="bg-blue-600 p-10 rounded-[3.5rem] text-white shadow-2xl shadow-blue-100">
             <div className="flex items-center gap-3 mb-8">
                <Map className="opacity-40" size={24} />
                <h3 className="text-xl font-bold italic tracking-tight">Division Map</h3>
             </div>
             <SylhetMap />
          </div>
       </div>
    </div>
  );
}

function OfficerFeedback() {
  const { user } = useAuth();
  const [sentAdvisories, setSentAdvisories] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      dbService.getOfficerSuggestions(user.uid)
        .then(data => {
          setSentAdvisories(data);
          setLoading(false);
        });
    }
  }, [user]);

  return (
    <div className="space-y-8">
       <div>
         <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Advisory History</h1>
         <p className="text-gray-500 mt-1">Review and manage the feedback provided to regional farmers.</p>
       </div>

       <div className="space-y-6">
          {loading ? (
             <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>
          ) : sentAdvisories.length > 0 ? sentAdvisories.map(advisory => (
             <div key={advisory.id} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm group hover:border-blue-100 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                   <div className="flex items-start gap-5">
                      <div className="h-14 w-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                         <FileText size={28} />
                      </div>
                      <div>
                         <div className="flex items-center gap-3 mb-2">
                            <h4 className="text-lg font-bold text-gray-900">Advisory #{advisory.id?.slice(-4)}</h4>
                            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-blue-50 text-blue-600 rounded">Published</span>
                         </div>
                         <p className="text-gray-600 leading-relaxed max-w-2xl">{advisory.message}</p>
                      </div>
                   </div>
                   <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 border-t md:border-t-0 pt-4 md:pt-0 border-gray-50">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
                         <Clock size={12} />
                         {new Date(advisory.timestamp).toLocaleString()}
                      </div>
                      <Link 
                        to={`/dashboard/farmers/`} 
                        className="text-xs font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                      >
                         Farmer Profile <ArrowUpRight size={14} />
                      </Link>
                   </div>
                </div>
             </div>
          )) : (
            <div className="bg-white p-20 rounded-[3.5rem] border border-gray-100 text-center">
               <MessagesSquare size={48} className="mx-auto text-gray-200 mb-6" />
               <p className="text-gray-500 font-bold tracking-tight">No advisories sent yet.</p>
               <Link to="/dashboard" className="text-blue-600 text-sm font-bold mt-4 block hover:underline">Send your first advisory</Link>
            </div>
          )}
       </div>
    </div>
  );
}

function OfficerStat({ label, value, trend, icon, color }: any) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-100 transition-all group">
       <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform", color)}>
          {icon}
       </div>
       <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">{label}</div>
       <div className="text-3xl font-black text-gray-900 mb-3 tracking-tight">{value}</div>
       <div className="flex items-center gap-1.5 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-md w-fit">
          <ArrowUpRight size={10} />
          {trend}
       </div>
    </div>
  );
}


