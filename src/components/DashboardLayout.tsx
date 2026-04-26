import React, { ReactNode, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Sprout, 
  LayoutDashboard, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  Bell,
  Search,
  User,
  PlusCircle,
  BarChart3,
  Stethoscope,
  MessagesSquare,
  Package,
  ClipboardList,
  MapPin,
  CheckCircle2,
  Menu,
  X,
  CloudSun,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardLayoutProps {
  children: ReactNode;
  activeTab?: string;
}

export default function DashboardLayout({ children, activeTab }: DashboardLayoutProps) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = {
    farmer: [
      { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/dashboard' },
      { icon: <MapPin size={20} />, label: 'Farm Management', path: '/dashboard/farms' },
      { icon: <ClipboardList size={20} />, label: 'Crop Records', path: '/dashboard/crops' },
      { icon: <Package size={20} />, label: 'Market Listings', path: '/dashboard/products' },
      { icon: <ShoppingCart size={20} />, label: 'Sales/Orders', path: '/dashboard/orders' },
    ],
    buyer: [
      { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/dashboard' },
      { icon: <Search size={20} />, label: 'Marketplace', path: '/marketplace' },
      { icon: <ShoppingCart size={20} />, label: 'My Orders', path: '/dashboard/orders' },
    ],
    admin: [
       { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/dashboard' },
       { icon: <User size={20} />, label: 'Users', path: '/dashboard/users' },
       { icon: <Settings size={20} />, label: 'System', path: '/dashboard/settings' },
    ],
    officer: [
       { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/dashboard' },
       { icon: <BarChart3 size={20} />, label: 'Farming Trends', path: '/dashboard/trends' },
       { icon: <MessagesSquare size={20} />, label: 'Suggestions', path: '/dashboard/feedback' },
    ]
  };

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New Order Received', desc: 'Someone just bought 5kg of BRRI 100.', time: '2 mins ago', type: 'order', read: false },
    { id: 2, title: 'Weather Alert', desc: 'Heavy rain expected in Sylhet region.', time: '1 hour ago', type: 'alert', read: false },
    { id: 3, title: 'Price Update', desc: 'Market price for Black Rice rose by 5%.', time: '3 hours ago', type: 'market', read: false }
  ]);

  const clearNotifications = () => setNotifications([]);
  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const currentMenu = profile ? menuItems[profile.role] : [];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "bg-white border-r border-gray-100 flex flex-col fixed md:sticky top-0 h-screen transition-all duration-300 z-[60] md:z-auto",
        "w-72",
        isMobileMenuOpen ? "left-0 shadow-2xl" : "-left-72 md:left-0",
        "flex"
      )}>
        <div className="p-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
             <div className="bg-black p-2 rounded-xl">
               <Sprout className="text-white h-6 w-6" />
             </div>
             <span className="text-xl font-bold text-gray-900 tracking-tight">Black Rice</span>
          </Link>
          <button className="md:hidden p-2" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {currentMenu.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all group",
                location.pathname === item.path 
                  ? "bg-green-50 text-green-700 shadow-sm border border-green-100" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <span className={cn(
                "transition-transform group-hover:scale-110",
                location.pathname === item.path ? "text-green-600" : "text-gray-400"
              )}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-gray-50 space-y-4">
           <button 
             onClick={handleLogout}
             className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-all group"
           >
             <LogOut size={20} />
             Sign Out
           </button>
           
           <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                {profile?.name[0].toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-bold text-gray-900 truncate">{profile?.name?.split('@')[0].replace(/Demo |Preview /i, '')}</div>
                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider transition-colors group-hover:text-green-600">
                  {profile?.role}
                </div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4 md:hidden">
             <button 
               onClick={() => setIsMobileMenuOpen(true)}
               className="p-2 -ml-2 text-gray-500 hover:bg-gray-50 rounded-xl"
             >
               <Menu size={24} />
             </button>
             <div className="flex items-center gap-2">
                <Sprout className="text-black h-5 w-5" />
                <span className="font-bold text-gray-900 text-sm">SmartFarm</span>
             </div>
          </div>

          <div className="hidden md:flex items-center bg-gray-50 border border-transparent focus-within:border-green-500 focus-within:bg-white rounded-2xl px-4 py-2.5 w-96 transition-all group">
             <Search size={18} className="text-gray-400 mr-3" />
             <input 
               type="text" 
               placeholder="Search records, products..." 
               className="bg-transparent text-sm outline-none w-full text-gray-900"
             />
          </div>

          <div className="flex items-center gap-4">
             {profile?.role === 'farmer' && (
               <Link 
                to="/dashboard/orders" 
                className="hidden md:flex h-10 px-4 rounded-xl bg-orange-50 text-orange-600 items-center justify-center gap-2 text-xs font-bold hover:bg-orange-100 transition-all"
               >
                 <ShoppingCart size={16} />
                 Sales
               </Link>
             )}

             <div className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="h-10 w-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-all relative"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                  )}
                </button>

                <AnimatePresence>
                  {isNotificationsOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)} />
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-4 w-80 bg-white rounded-[2rem] border border-gray-100 shadow-2xl z-50 overflow-hidden"
                      >
                         <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
                            <h3 className="font-bold text-gray-900">Notifications</h3>
                            {notifications.length > 0 && (
                              <button 
                                onClick={clearNotifications}
                                className="text-[10px] font-bold text-green-600 uppercase tracking-widest hover:underline"
                              >
                                Clear all
                              </button>
                            )}
                         </div>
                         <div className="max-h-96 overflow-y-auto bg-white">
                            {notifications.length > 0 ? notifications.map((n) => (
                              <div 
                                key={n.id} 
                                onClick={() => markAsRead(n.id)}
                                className={cn(
                                  "p-6 hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 last:border-0",
                                  !n.read && "bg-green-50/10"
                                )}
                              >
                                 <div className="flex gap-4">
                                    <div className={cn(
                                      "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                                      n.type === 'order' ? "bg-green-50 text-green-600" :
                                      n.type === 'alert' ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
                                    )}>
                                       {n.type === 'order' ? <ShoppingCart size={18} /> : 
                                        n.type === 'alert' ? <CloudSun size={18} /> : <TrendingUp size={18} />}
                                    </div>
                                    <div>
                                       <div className="text-sm font-bold text-gray-900">{n.title}</div>
                                       <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.desc}</div>
                                       <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">{n.time}</div>
                                    </div>
                                 </div>
                              </div>
                            )) : (
                              <div className="py-12 text-center">
                                <Bell className="mx-auto text-gray-200 mb-2" size={32} />
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No notifications</p>
                              </div>
                            )}
                         </div>
                         <Link to="/dashboard" className="block p-4 text-center text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors bg-gray-50/50">
                            View All Notifications
                         </Link>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
             </div>
             <div className="h-10 w-10 rounded-full bg-gray-900 flex items-center justify-center text-white font-bold text-sm">
               {profile?.name[0].toUpperCase()}
             </div>
          </div>
        </header>

        <div className="p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
