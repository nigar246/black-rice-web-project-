import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sprout, ShoppingCart, ShieldCheck, ClipboardCheck, ArrowRight, ChevronRight, BarChart3, CloudSun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user, profile } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b border-gray-100 py-4 px-6 md:px-12 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-black p-2 rounded-xl">
            <Sprout className="text-white h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">Black Rice <span className="font-light text-black">SmartFarm</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
          <Link to="/marketplace" className="hover:text-green-600 transition-colors">Marketplace</Link>
          <a href="#features" className="hover:text-green-600 transition-colors">Features</a>
          <a href="#about" className="hover:text-green-600 transition-colors">About</a>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <Link 
              to="/dashboard" 
              className="bg-green-600 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-green-700 transition-all shadow-lg shadow-green-100"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/auth" className="text-sm font-medium text-gray-600 hover:text-green-600">Log in</Link>
              <Link 
                to="/auth?mode=register" 
                className="bg-green-600 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-green-700 transition-all shadow-lg shadow-green-100"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-6 md:px-12 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-green-50 border border-green-100 text-green-700 text-xs font-semibold uppercase tracking-wider">
            Revolutionizing Black Rice Farming
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight mb-6">
            Smart Farming for a <span className="text-green-600">Better Yield.</span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed">
            Manage your crops, track your yields, and connect directly with buyers in our specialized marketplace for high-quality black rice.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link 
              to="/auth?mode=register" 
              className="bg-green-600 text-white px-8 py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-green-700 transition-all shadow-xl shadow-green-200 group"
            >
              Join as a Farmer
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/marketplace" 
              className="bg-white border-2 border-gray-100 text-gray-700 px-8 py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
            >
              Browse Marketplace
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="aspect-square rounded-3xl bg-green-100 overflow-hidden relative shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=2672&auto=format&fit=crop" 
              alt="Rice Farming" 
              className="object-cover w-full h-full mix-blend-multiply opacity-90"
            />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50 py-24 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
           {[
             { label: 'Farmers Joined', value: '500+' },
             { label: 'Soil Types Supported', value: '12' },
             { label: 'Market Volume', value: '৳ 2.5M+' }
           ].map((stat, i) => (
             <div key={i} className="text-center">
               <div className="text-4xl font-bold text-gray-900 mb-1">{stat.value}</div>
               <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">{stat.label}</div>
             </div>
           ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Powerful Tools for Every Stage</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">Everything you need to manage your farming operations from planting to selling.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <BarChart3 className="text-blue-600" />,
              title: "Farm Management",
              desc: "Track land size, soil types, and location for precision farming optimization.",
              bg: "bg-blue-50"
            },
            {
              icon: <ShoppingCart className="text-purple-600" />,
              title: "Direct Marketplace",
              desc: "Skip the middleman. Sell your black rice directly to consumers at market-leading prices.",
              bg: "bg-purple-50"
            },
            {
              icon: <CloudSun className="text-orange-600" />,
              title: "Weather Intelligence",
              desc: "Get localized weather forecasts helping you plan your irrigation and harvest cycles.",
              bg: "bg-orange-50"
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="p-8 rounded-3xl bg-white border border-gray-100 hover:border-green-200 hover:shadow-2xl hover:shadow-green-50 transition-all"
            >
              <div className={`${feature.bg} w-14 h-14 rounded-2xl flex items-center justify-center mb-6`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 pb-32">
        <div className="max-w-6xl mx-auto bg-green-900 rounded-[3rem] p-12 md:p-24 relative overflow-hidden text-center text-white">
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-8">Ready to grow with smarter data?</h2>
            <p className="text-green-100 text-lg mb-10 max-w-2xl mx-auto opacity-80">
              Join hundreds of farmers and buyers using our platform to modernize the black rice industry.
            </p>
            <Link 
              to="/auth?mode=register" 
              className="bg-white text-green-900 px-10 py-5 rounded-2xl font-bold inline-flex items-center gap-3 hover:bg-green-50 transition-all shadow-2xl"
            >
              Create Free Account
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          {/* Abstract blobs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-800 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-700/30 rounded-full blur-3xl -ml-48 -mb-48 opacity-50"></div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-12 px-6 text-center text-sm text-gray-500">
        &copy; 2026 Black Rice SmartFarm Management. All Rights Reserved.
      </footer>
    </div>
  );
}
