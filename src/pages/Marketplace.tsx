import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';
import { MarketProduct, Order } from '../types';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Search, Filter, ShoppingBag, ArrowRight, X, Check, Loader2 } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Marketplace() {
  const { profile, user } = useAuth();
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [cart, setCart] = useState<{product: MarketProduct, qty: number}[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    dbService.getAllProducts().then(res => {
      setProducts(res);
      setLoading(false);
    });
  }, []);

  const addToCart = (product: MarketProduct) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleCheckout = async () => {
    if (!user) {
      alert("Please log in to place an order.");
      return;
    }
    setBuying(true);
    try {
      for (const item of cart) {
        await dbService.placeOrder({
          buyerId: user.uid,
          sellerId: item.product.farmerId,
          productId: item.product.id!,
          productName: item.product.name,
          quantity: item.qty,
          totalPrice: item.product.price * item.qty,
          status: 'pending',
          createdAt: new Date().toISOString()
        });
      }
      setCart([]);
      setIsCartOpen(false);
      alert("Orders placed successfully!");
    } catch (err) {
      console.error(err);
      alert("Checkout failed.");
    } finally {
      setBuying(false);
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.product.price * item.qty), 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
       <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-40">
          <Link to="/" className="font-bold text-xl text-gray-900">Black Rice <span className="text-black font-light italic">Market</span></Link>
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setIsCartOpen(true)}
               className="relative p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-all group"
             >
                <ShoppingCart size={22} className="text-gray-600 group-hover:text-green-600" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-green-600 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white">
                    {cart.reduce((a, b) => a + b.qty, 0)}
                  </span>
                )}
             </button>
             {user ? (
                <Link to="/dashboard" className="h-10 w-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                   {profile?.name[0].toUpperCase()}
                </Link>
             ) : (
                <Link to="/auth" className="text-sm font-bold text-green-600">Login</Link>
             )}
          </div>
       </nav>

       <header className="bg-green-900 py-16 px-6 text-white text-center">
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Direct from the Soil.</motion.h1>
          <p className="text-green-100 opacity-80 max-w-xl mx-auto text-lg mb-8 font-light">Supporting local farmers by providing premium black rice directly to your kitchen.</p>
          
          <div className="max-w-2xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 p-2 rounded-2xl flex items-center">
             <Search className="ml-4 text-green-200" size={20} />
             <input type="text" placeholder="Search premium varieties..." className="flex-1 bg-transparent px-4 py-3 outline-none text-white placeholder:text-green-300" />
             <button className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-bold transition-all">Search</button>
          </div>
       </header>

       <main className="max-w-7xl mx-auto px-6 py-12">
          {loading ? (
             <div className="flex flex-col items-center py-20 gap-4">
                <Loader2 className="animate-spin h-8 w-8 text-green-600" />
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Harvesting data...</p>
             </div>
          ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {products.map((product) => (
                   <motion.div 
                     layout
                     key={product.id}
                     className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-green-100 transition-all group"
                   >
                      <div className="aspect-square bg-gray-50 relative overflow-hidden">
                        <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-green-700">
                          Fresh Harvest
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="text-xs font-bold text-green-600 mb-2 uppercase tracking-wide">{product.farmerName || 'Premium Farmer'}</div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{product.name}</h3>
                        <p className="text-gray-500 text-xs line-clamp-2 mb-4 leading-relaxed">{product.description}</p>
                        <div className="flex items-center justify-between">
                           <div>
                              <span className="text-xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
                              <span className="text-xs text-gray-400 ml-1">/{product.unit}</span>
                           </div>
                           <button 
                             onClick={() => addToCart(product)}
                             className="bg-gray-900 text-white p-3 rounded-2xl hover:bg-green-600 transition-all shadow-lg active:scale-95"
                           >
                             <ShoppingBag size={20} />
                           </button>
                        </div>
                      </div>
                   </motion.div>
                ))}
             </div>
          )}
       </main>

       {/* Cart Slide-over */}
       <AnimatePresence>
          {isCartOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsCartOpen(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
              />
              <motion.div 
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                className="fixed top-0 right-0 h-screen w-full max-w-md bg-white z-[101] shadow-2xl flex flex-col"
              >
                  <div className="p-8 flex items-center justify-between border-b border-gray-50">
                     <h2 className="text-2xl font-bold text-gray-900">Your Basket</h2>
                     <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-50 rounded-full">
                       <X size={24} />
                     </button>
                  </div>

                  <div className="flex-1 p-8 overflow-y-auto space-y-6">
                     {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                           <ShoppingBag size={64} className="mb-4 text-gray-300" />
                           <p className="font-bold text-gray-400 tracking-tighter text-lg">Your basket is empty</p>
                           <button onClick={() => setIsCartOpen(false)} className="text-green-600 font-bold mt-2 hover:underline">Start shopping</button>
                        </div>
                     ) : (
                        cart.map((item) => (
                           <div key={item.product.id} className="flex gap-4">
                              <div className="h-20 w-20 bg-gray-50 rounded-2xl overflow-hidden shrink-0">
                                 <img src={item.product.thumbnail} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1">
                                 <div className="font-bold text-gray-900 text-base">{item.product.name}</div>
                                 <div className="text-xs text-gray-400">Qty: {item.qty} × {formatCurrency(item.product.price)}</div>
                              </div>
                              <div className="font-bold text-gray-900">{formatCurrency(item.product.price * item.qty)}</div>
                           </div>
                        ))
                     )}
                  </div>

                  {cart.length > 0 && (
                    <div className="p-8 bg-gray-50 rounded-t-[3rem] border-t border-gray-100">
                       <div className="flex justify-between items-center mb-6">
                          <span className="text-gray-500 font-medium">Subtotal</span>
                          <span className="text-2xl font-bold text-gray-900">{formatCurrency(cartTotal)}</span>
                       </div>
                       <button 
                         disabled={buying}
                         onClick={handleCheckout}
                         className="w-full bg-green-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-100 flex items-center justify-center gap-3 disabled:opacity-50"
                       >
                         {buying ? <Loader2 className="animate-spin" /> : <Check />}
                         {buying ? "Processing..." : "Place Order Now"}
                       </button>
                       <p className="text-[10px] text-center mt-4 text-gray-400 font-bold uppercase tracking-widest">Secure checkout with Black Rice SmartFarm</p>
                    </div>
                  )}
              </motion.div>
            </>
          )}
       </AnimatePresence>
    </div>
  );
}
