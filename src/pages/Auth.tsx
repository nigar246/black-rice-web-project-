import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Sprout, Mail, Lock, User, MapPin, Phone, ArrowLeft, Loader2, ShieldCheck, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Auth() {
  const { login, register } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isRegister = searchParams.get('mode') === 'register';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    role: 'farmer' as UserRole,
    location: '',
    phone: ''
  });

  const previewAccounts = [
    { label: 'Farmer', email: 'farmer@preview.com', role: 'farmer' },
    { label: 'Buyer Preview', email: 'buyer@preview.com', role: 'buyer' },
    { label: 'Officer Preview', email: 'officer@preview.com', role: 'officer' },
    { label: 'Admin Preview', email: 'admin@preview.com', role: 'admin' },
  ];

  const handleQuickLogin = async (preview: typeof previewAccounts[0]) => {
    setLoading(true);
    setError('');
    
    try {
      await login(preview.email, 'password123');
      navigate('/dashboard');
    } catch (err: any) {
      setError("Preview Login Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        await register({
          email: form.email,
          name: form.name,
          role: form.role,
          location: form.location,
          phone: form.phone,
          createdAt: new Date().toISOString()
        });
      } else {
        await login(form.email, form.password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Visual Side */}
      <div className={cn(
        "hidden md:flex md:w-1/2 bg-green-900 p-12 flex-col justify-between text-white transition-all duration-500",
        isRegister ? "order-last" : "order-first"
      )}>
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-green-300 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm font-semibold tracking-wide uppercase">Back to Home</span>
          </Link>
          <div className="mt-20">
            <div className="bg-black/20 backdrop-blur-md border border-white/10 p-4 rounded-2xl w-fit mb-8">
              <Sprout className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              {isRegister ? "Join our growing community." : "Welcome back to your farm."}
            </h2>
          </div>
        </div>
        
        {/* Quick Preview Section (Sidebar) */}
        {!isRegister && (
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-[2rem]">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <ShieldCheck className="text-green-400" />
              Quick Access (Preview)
            </h3>
            <p className="text-sm text-green-200/70 mb-6">Test the system using predefined roles instantly.</p>
            <div className="grid grid-cols-2 gap-3">
              {previewAccounts.map((preview) => (
                <button
                  key={preview.role}
                  onClick={() => handleQuickLogin(preview)}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 py-3 rounded-xl text-xs font-bold transition-all text-white flex items-center justify-center gap-2"
                >
                  {preview.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Form Side */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white border border-gray-100 p-8 md:p-12 rounded-[2.5rem] shadow-xl shadow-gray-200/50"
        >
          <div className="mb-10">
            <div className="flex md:hidden items-center gap-2 mb-4">
              <Sprout className="h-6 w-6 text-black" />
              <span className="font-bold">Black Rice SmartFarm</span>
            </div>
            <div className="flex justify-between items-start mb-2">
              <h1 className="text-3xl font-bold text-gray-900">
                {isRegister ? "Sign Up" : "Sign In"}
              </h1>
              {isRegister && (
                <button 
                  onClick={() => navigate('/auth')}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all"
                  title="Cancel"
                >
                  <X size={20} />
                </button>
              )}
            </div>
            <p className="text-gray-500 text-sm">
              {isRegister ? "Start your smart farming journey today." : "Access your smart farming dashboard."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <>
                <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100 mb-2">
                  {(['farmer', 'buyer', 'officer'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setForm({ ...form, role: r })}
                      className={cn(
                        "flex-1 py-3 text-xs font-bold rounded-xl transition-all capitalize",
                        form.role === r ? "bg-white text-green-600 shadow-sm border border-gray-100" : "text-gray-400 hover:text-gray-600"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                  <input 
                    required
                    type="text" 
                    placeholder="Full Name"
                    className="w-full bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 pl-12 rounded-2xl text-sm transition-all outline-none"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
              <input 
                required
                type="email" 
                placeholder="Email Address"
                className="w-full bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 pl-12 rounded-2xl text-sm transition-all outline-none"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
              <input 
                required
                type="password" 
                placeholder="Password"
                className="w-full bg-gray-50 border border-transparent focus:border-green-500 focus:bg-white p-4 pl-12 rounded-2xl text-sm transition-all outline-none"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {error && <p className="text-red-500 text-xs font-medium bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}

            <button 
              disabled={loading}
              className="w-full bg-green-600 text-white font-bold py-4 rounded-2xl hover:bg-green-700 transition-all shadow-xl shadow-green-100 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isRegister ? "Create Account" : "Access Account"}
            </button>
          </form>

          {/* Quick Preview for Mobile */}
          {!isRegister && (
            <div className="md:hidden mt-10 p-6 bg-gray-50 rounded-3xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Preview Accounts</h3>
              <div className="grid grid-cols-2 gap-2">
                {previewAccounts.map((p) => (
                  <button key={p.role} onClick={() => handleQuickLogin(p)} className="bg-white p-2 rounded-lg text-[10px] font-bold border border-gray-100 shadow-sm">{p.label}</button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-8 text-center text-sm text-gray-500">
            {isRegister ? "Already have an account?" : "Don't have an account yet?"}
            <Link 
              to={isRegister ? "/auth" : "/auth?mode=register"} 
              className="ml-2 text-green-600 font-bold hover:underline"
            >
              {isRegister ? "Log in instead" : "Sign up now"}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
