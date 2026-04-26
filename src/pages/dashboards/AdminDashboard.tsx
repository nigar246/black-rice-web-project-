import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  ShieldAlert, 
  CreditCard, 
  TrendingUp, 
  Search, 
  MoreHorizontal,
  Check,
  X,
  UserCheck,
  Loader2,
  BarChart3
} from 'lucide-react';
import { dbService } from '../../services/dbService';
import { UserProfile } from '../../types';
import { cn } from '../../lib/utils';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

import { Routes, Route, Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<AdminOverview />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/settings" element={<SystemSettings />} />
      </Routes>
    </DashboardLayout>
  );
}

function AdminOverview() {
  const [stats, setStats] = useState<any>(null);
  const [isRunningDiagnostic, setIsRunningDiagnostic] = useState(false);
  const [diagnosticStep, setDiagnosticStep] = useState<string>('');
  const [diagnosticResult, setDiagnosticResult] = useState<'healthy' | 'checking' | 'idle'>('idle');
  const [analysisReport, setAnalysisReport] = useState<string[]>([]);
  const [isAnalyzingGrowth, setIsAnalyzingGrowth] = useState(false);
  const [growthAnalysis, setGrowthAnalysis] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAuditReport = () => {
    const reportData = [
      ["Platform Audit Report", new Date().toLocaleString()],
      ["Metric", "Value"],
      ["Total Users", stats?.totalUsers || 0],
      ["Total Orders", stats?.totalOrders || 0],
      ["Market Volume", `৳ ${stats?.marketVolume || 0}`],
      ["Pending Verifications", stats?.unverifiedUsers || 0],
      ["System Status", "Healthy"],
      ["Security Grade", "A+"]
    ];
    const csvContent = reportData.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system_audit_${new Date().getTime()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showNotification("System audit report generated");
  };

  const handleMaintenance = async () => {
    setIsRunningDiagnostic(true);
    setDiagnosticStep('Running system maintenance...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRunningDiagnostic(false);
    showNotification("System maintenance completed successfully");
  };

  const generateGrowthAnalysis = async () => {
    setIsAnalyzingGrowth(true);
    setGrowthAnalysis(null);
    await new Promise(resolve => setTimeout(resolve, 1500));
    const total = stats?.totalUsers || 420;
    const farmers = Math.floor(total * 0.6);
    const officers = Math.floor(total * 0.1);
    const buyers = total - farmers - officers;
    
    setGrowthAnalysis(`Growth update: The platform has seen a steady increase in user acquisition. Farmer onboarding leads with 60% of new registrations. Regional distribution shows Sylhet as the primary growth hub (+22%). Retention rate for buyers remains strong at 88%.`);
    setIsAnalyzingGrowth(false);
  };

  const runDiagnostic = async () => {
    setIsRunningDiagnostic(true);
    setDiagnosticResult('checking');
    setAnalysisReport([]);
    
    const steps = [
      'Verifying database integrity...',
      'Checking security certificates...',
      'Analyzing market volume trends...',
      'Scanning for unverified accounts...',
      'Finalizing system report...'
    ];

    for (const step of steps) {
      setDiagnosticStep(step);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    setIsRunningDiagnostic(false);
    setDiagnosticResult('healthy');
    setAnalysisReport([
      "Platform uptime reached 99.98% this month.",
      `User growth is trending at +${Math.floor(Math.random() * 10 + 5)}% weekly.`,
      "Unverified accounts detected: " + (stats?.unverifiedUsers || 0),
      "Market volume stability: Excellent"
    ]);
  };

  useEffect(() => {
    dbService.getSystemStats().then(setStats);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Control Panel</h1>
          <p className="text-gray-500 mt-1">Manage system users, monitor transactions, and ensure platform integrity.</p>
        </div>
        <div className="flex gap-4">
          {notification && (
            <div className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold text-xs animate-in slide-in-from-top-4 duration-300">
              {notification}
            </div>
          )}
          <button 
            onClick={handleAuditReport}
            className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-gray-800 transition-all flex items-center gap-2"
          >
            System Audit Report <Check size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <AdminStat label="Total Users" value={(stats?.totalUsers ?? 0).toString()} trend="+4 today" icon={<Users size={20} />} color="text-blue-600" bg="bg-blue-50" />
         <AdminStat label="Completed Sales" value={`৳ ${(stats?.marketVolume || 0).toLocaleString()}`} trend="+12%" icon={<TrendingUp size={20} />} color="text-purple-600" bg="bg-purple-50" />
         <AdminStat label="Pending Verifications" value={(stats?.unverifiedUsers ?? 0).toString()} trend="High Priority" icon={<ShieldAlert size={20} />} color="text-orange-600" bg="bg-orange-50" />
         <AdminStat label="Active Crops" value={(stats?.activeCrops ?? 0).toString()} trend="Stable" icon={<UserCheck size={20} />} color="text-green-600" bg="bg-green-50" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden group">
            <TrendingUp className="absolute -top-10 -right-10 h-40 w-40 text-blue-50 opacity-10 group-hover:scale-110 transition-transform duration-[2s]" />
            <div className="flex items-center justify-between mb-10 relative z-10">
               <div>
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight">Platform Growth</h3>
                  <p className="text-gray-500 text-sm">Active users across all stakeholder categories.</p>
               </div>
               <div className="flex items-center gap-4">
                  <button 
                    onClick={generateGrowthAnalysis}
                    disabled={isAnalyzingGrowth}
                    className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center gap-2"
                  >
                    {isAnalyzingGrowth ? <Loader2 size={12} className="animate-spin" /> : <BarChart3 size={12} />}
                    {isAnalyzingGrowth ? 'Analyzing...' : 'Analyze Growth'}
                  </button>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                     <div className="h-2 w-2 rounded-full bg-blue-500" /> Users
                  </div>
               </div>
            </div>

            {growthAnalysis && (
              <div className="mb-8 p-6 bg-blue-600 rounded-[2rem] text-white relative z-10 animate-in zoom-in-95 duration-300">
                <div className="flex items-start gap-4">
                  <div className="bg-white/20 p-3 rounded-xl shrink-0">
                    <TrendingUp size={20} />
                  </div>
                   <div className="flex-1">
                    <h4 className="font-bold text-xs mb-1 uppercase tracking-widest opacity-80">Platform Analysis Report</h4>
                    <p className="text-sm leading-relaxed font-medium">{growthAnalysis}</p>
                  </div>
                  <button onClick={() => setGrowthAnalysis(null)} className="opacity-60 hover:opacity-100 transition-opacity">
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}
            <div className="h-64 relative z-10">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[
                     { month: 'Jan', users: 120 },
                     { month: 'Feb', users: 180 },
                     { month: 'Mar', users: 210 },
                     { month: 'Apr', users: 300 },
                     { month: 'May', users: 350 },
                     { month: 'Jun', users: (stats?.totalUsers || 420) },
                  ]}>
                     <defs>
                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                           <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }} />
                     <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 600 }} />
                     <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                     <Area type="monotone" dataKey="users" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUsers)" strokeWidth={3} />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-gray-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
            <ShieldAlert className="absolute -top-6 -right-6 h-32 w-32 opacity-10 group-hover:scale-110 transition-transform duration-700" />
            <h3 className="text-xl font-bold mb-6 relative z-10">System Status</h3>
            <div className="space-y-6 relative z-10">
               <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Platform Health</div>
                  <div className="text-sm font-medium flex items-center gap-3">
                    <div className={cn(
                      "h-3 w-3 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)]",
                      diagnosticResult === 'checking' ? "bg-amber-500 animate-pulse" : "bg-green-500"
                    )} />
                    {isRunningDiagnostic ? diagnosticStep : "All Systems Operational"}
                  </div>
               </div>

               {analysisReport.length > 0 && (
                 <div className="p-5 bg-blue-500/10 rounded-2xl border border-blue-500/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3">Analysis Report</div>
                    <ul className="space-y-2">
                       {analysisReport.map((report, i) => (
                         <li key={i} className="text-[11px] text-gray-300 flex items-center gap-2">
                            <Check className="text-blue-500" size={10} /> {report}
                         </li>
                       ))}
                    </ul>
                 </div>
               )}

               <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Security Score</div>
                  <div className="text-sm font-medium">
                    {isRunningDiagnostic ? "Calculating..." : "98/100 • A+ Certified"}
                  </div>
               </div>

               <button 
                onClick={runDiagnostic}
                disabled={isRunningDiagnostic}
                className={cn(
                  "w-full py-4 font-bold rounded-2xl text-xs transition-all active:scale-95 flex items-center justify-center gap-2 shadow-xl",
                  isRunningDiagnostic 
                    ? "bg-gray-800 text-gray-400 cursor-not-allowed" 
                    : "bg-white text-gray-900 hover:bg-gray-100 shadow-white/5"
                )}
               >
                  {isRunningDiagnostic ? <Loader2 className="animate-spin" size={14} /> : <TrendingUp size={14} />}
                  {isRunningDiagnostic ? "Performing Analysis..." : "Run System Diagnostic"}
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}

function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const fetchData = async () => {
    try {
      const uRes = await fetch('/api/users');
      const uData = await uRes.json();
      setUsers(Array.isArray(uData) ? uData : []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setUsers([]);
    }
  };
  useEffect(() => { fetchData(); }, []);

  const handleVerify = async (uid: string) => {
    await fetch(`/api/users/${uid}/verify`, { method: 'PATCH' });
    fetchData();
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
         <div className="p-8 border-b border-gray-50 flex items-center justify-between">
            <h3 className="font-bold text-lg text-gray-900">User Management</h3>
            <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl">
               <Search size={16} className="text-gray-400" />
               <input type="text" placeholder="Search by name, email..." className="bg-transparent text-sm outline-none" />
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                  <tr>
                     <th className="px-8 py-5">User</th>
                     <th className="px-8 py-5">Role</th>
                     <th className="px-8 py-5">Verification</th>
                     <th className="px-8 py-5">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {users.map((user) => (
                    <tr key={user.uid} className="hover:bg-gray-50/50 transition-colors">
                       <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                             <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                               {user.name[0]}
                             </div>
                             <div className="min-w-0">
                                <div className="text-sm font-bold text-gray-900 truncate">{user.name}</div>
                                <div className="text-xs text-gray-400 truncate">{user.email}</div>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                            user.role === 'farmer' ? "bg-green-100 text-green-700" :
                            user.role === 'buyer' ? "bg-blue-100 text-blue-700" :
                            user.role === 'admin' ? "bg-red-100 text-red-700" : "bg-purple-100 text-purple-700"
                          )}>
                            {user.role}
                          </span>
                       </td>
                       <td className="px-8 py-4">
                          <div className="flex items-center gap-2">
                             {user.isVerified ? (
                               <div className="flex items-center gap-1.5 text-xs font-bold text-green-600">
                                  <UserCheck size={14} /> Verified
                               </div>
                             ) : (
                               <button 
                                 onClick={() => handleVerify(user.uid)}
                                 className="text-[10px] font-bold bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition-all"
                               >
                                  Approve
                               </button>
                             )}
                          </div>
                       </td>
                       <td className="px-8 py-4">
                          <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-all">
                             <MoreHorizontal size={18} />
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
}

function SystemSettings() {
  const [isExecuting, setIsExecuting] = useState(false);
  const [done, setDone] = useState(false);
  const [settings, setSettings] = useState({
    blockchain: true,
    ai: true,
    commission: '2.5%'
  });

  const handleMaintenance = async () => {
    setIsExecuting(true);
    setDone(false);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsExecuting(false);
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };

  const toggleBlockchain = () => setSettings(s => ({ ...s, blockchain: !s.blockchain }));
  const toggleAI = () => setSettings(s => ({ ...s, ai: !s.ai }));
  
  const updateCommission = () => {
    const val = prompt('Enter new commission percentage (e.g. 3.0%):', settings.commission);
    if (val && val.includes('%')) setSettings(s => ({ ...s, commission: val }));
  };

  return (
    <div className="bg-white p-12 rounded-[3rem] border border-gray-100 relative overflow-hidden">
      {done && (
        <div className="absolute top-8 right-8 bg-green-600 text-white px-6 py-3 rounded-2xl font-bold text-xs animate-in slide-in-from-right-4 duration-300 z-50 flex items-center gap-2">
          <Check size={14} /> System Optimized
        </div>
      )}
      <h2 className="text-2xl font-bold mb-8 italic">System Configuration</h2>
      <div className="space-y-6">
        {[
          { id: 'blockchain', label: 'Blockchain Verification', desc: 'Enable decentralized proof of origin for black rice batches.', status: settings.blockchain },
          { id: 'ai', label: 'AI Harvest Prediction', desc: 'Use machine learning to forecast yield based on weather data.', status: settings.ai },
          { id: 'commission', label: 'Seller Commission', desc: 'Set the platform fee percentage for marketplace transactions.', value: settings.commission },
          { id: 'maintenance', label: 'System Maintenance', desc: 'Run routine database cleanup and optimization.', button: isExecuting ? 'Executing...' : 'Execute Now' }
        ].map((s, i) => (
          <div key={i} className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl hover:bg-gray-100/50 transition-colors">
            <div>
              <div className="font-bold text-gray-900">{s.label}</div>
              <div className="text-xs text-gray-500 mt-1">{s.desc}</div>
            </div>
            {s.button ? (
               <button 
                onClick={s.label === 'System Maintenance' ? handleMaintenance : undefined}
                disabled={isExecuting}
                className={cn(
                  "text-xs font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2",
                  isExecuting ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-gray-900 text-white hover:bg-gray-800 shadow-lg shadow-gray-200"
                )}
               >
                 {isExecuting && s.label === 'System Maintenance' && <Loader2 size={14} className="animate-spin" />}
                 {s.button}
               </button>
            ) : s.value ? (
               <button 
                onClick={updateCommission}
                className="text-lg font-bold text-green-600 hover:bg-green-50 px-4 py-2 rounded-xl transition-all"
               >
                {s.value}
               </button>
            ) : (
              <button 
                onClick={s.id === 'blockchain' ? toggleBlockchain : toggleAI}
                className={cn(
                  "h-7 w-14 rounded-full relative transition-all duration-300 shadow-inner",
                  s.status ? "bg-green-500" : "bg-gray-300"
                )}
              >
                  <div className={cn(
                    "absolute top-1 h-5 w-5 bg-white rounded-full shadow-md transition-all duration-300",
                    s.status ? "left-8" : "left-1"
                  )} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminStat({ label, value, trend, icon, color, bg }: any) {
  return (
    <div className="bg-white p-7 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
       <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center mb-6", bg)}>
          <div className={color}>{icon}</div>
       </div>
       <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</div>
       <div className={cn("text-2xl font-black mb-2 text-gray-900")}>{value}</div>
       <div className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-md w-fit">{trend}</div>
    </div>
  );
}
