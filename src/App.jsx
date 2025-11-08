import React, { useState, useEffect } from "react";
import { HashRouter as Router, Routes, Route, Link } from "react-router-dom";
import { ShoppingCart, Menu, X, Search, Moon, Sun, User, LogIn } from "lucide-react";
import { motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";

/*
  DripKart - consolidated working App
  - TailwindCSS assumed
  - Uses HashRouter so preview works in static environments
  - Includes: ProductCard with add-to-cart toast & added state, skeleton loader, smooth in-view animations
*/

const makeImg = (label) => `https://via.placeholder.com/600x600?text=${encodeURIComponent(label)}`;

// Random ratings between 2, 3, 4, 5 stars
const getRandomRating = () => Math.floor(Math.random() * 4) + 2; // Returns 2, 3, 4, or 5

const products = {
  men: Array.from({ length: 20 }, (_, i) => ({ id: `men-${i+1}`, name: `Men Product ${i+1}`, price: 999 + i * 10, img: makeImg(`Men ${i+1}`), stock: Math.floor(Math.random() * 20) + 1, rating: getRandomRating() })),
  women: Array.from({ length: 20 }, (_, i) => ({ id: `women-${i+1}`, name: `Women Product ${i+1}`, price: 899 + i * 10, img: makeImg(`Women ${i+1}`), stock: Math.floor(Math.random() * 20) + 1, rating: getRandomRating() })),
  kids: Array.from({ length: 20 }, (_, i) => ({ id: `kids-${i+1}`, name: `Kids Product ${i+1}`, price: 499 + i * 10, img: makeImg(`Kids ${i+1}`), stock: Math.floor(Math.random() * 20) + 1, rating: getRandomRating() })),
  accessories: Array.from({ length: 20 }, (_, i) => ({ id: `acc-${i+1}`, name: `Accessory ${i+1}`, price: 299 + i * 10, img: makeImg(`Acc ${i+1}`), stock: Math.floor(Math.random() * 20) + 1, rating: getRandomRating() }))
};

function formatINR(n) {
  return `₹${n.toLocaleString("en-IN")}`;
}

const StarRating = ({ rating }) => {
  const fullStars = rating;
  const emptyStars = 5 - fullStars;

  return (
    <div className="flex items-center gap-0.5 text-sm mb-1">
      {/* Full stars */}
      {Array.from({ length: fullStars }).map((_, i) => (
        <span key={`full-${i}`} className="text-yellow-400 inline-block text-lg leading-none" style={{ fontSize: '1.125rem', lineHeight: '1' }}>⭐</span>
      ))}
      {/* Empty stars - using outline star */}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <span key={`empty-${i}`} className="text-gray-400 inline-block leading-none" style={{ fontSize: '1.5rem', lineHeight: '1' }}>☆</span>
      ))}
    </div>
  );
};

const LoginModal = ({ isOpen, onClose, onLogin, theme }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && password) {
      onLogin(email);
      setEmail("");
      setPassword("");
      onClose();
      toast.success("Login successful! 👋");
    } else {
      toast.error("Please fill in all fields");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm mt-70 ml-250" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md mx-4 rounded-2xl shadow-2xl ${theme === 'light' ? 'bg-white' : 'bg-[#102549]'} p-6`}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>Login</h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg hover:bg-opacity-20 hover:bg-gray-500 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className={`w-full px-4 py-2 rounded-lg border ${theme === 'light' ? 'bg-white border-gray-300 text-gray-800' : 'bg-[#0A1B3A] border-[#D4AF37]/30 text-white'} focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all`}
              required
            />
          </div>
          <div>
            <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`w-full px-4 py-2 rounded-lg border ${theme === 'light' ? 'bg-white border-gray-300 text-gray-800' : 'bg-[#0A1B3A] border-[#D4AF37]/30 text-white'} focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all`}
              required
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-2 rounded-lg bg-[#D4AF37] text-black font-semibold hover:bg-[#b8932e] transition-all"
          >
            Login
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

const Navbar = ({ cartCount, theme, toggleTheme, isLoggedIn, onLogin, onLogout }) => {
  const [openMenu, setOpenMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleLogin = (email) => {
    onLogin(email);
    setShowLoginModal(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-md shadow-lg border-b ${theme === 'light' ? 'bg-[#FEF9E7]/90 border-gray-300' : 'bg-[#0A1B3A]/70 border-white/10'}`}>
      <div className="py-5 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0 pl-4 md:pl-8 lg:pl-16">
          <div className="w-10 h-10 rounded-full bg-[#D4AF37] text-black flex items-center justify-center font-bold">D</div>
          <div>
            <div className="font-bold text-lg text-[#D4AF37]">DripKart</div>
            <div className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Dress Sharp. Live Bold.</div>
          </div>
        </Link>

        <div className="flex-1 max-w-7xl mx-auto px-4 flex items-center gap-4">
          <div className={`hidden md:flex gap-6 items-center font-medium shrink-0 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>
            <Link to="/men" className="nav-hover">Men</Link>
            <Link to="/women" className="nav-hover">Women</Link>
            <Link to="/kids" className="nav-hover">Kids</Link>
            <Link to="/accessories" className="nav-hover">Accessories</Link>
          </div>

          {/* Search Bar */}
          <div className="flex flex-1 mx-4 ml-6 mr-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border border-[#D4AF37]/30 rounded-lg focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all text-sm sm:text-base ${theme === 'light' ? 'bg-white text-gray-800 placeholder-gray-500' : 'bg-[#102549] text-white placeholder-gray-400'}`}
              />
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 ml-auto pr-4 md:pr-8 lg:pr-16">
            <button 
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-all hover:bg-opacity-20 hover:bg-gray-500 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            
            <Link to="/cart" className="relative inline-flex items-center">
              <ShoppingCart size={20} className={theme === 'light' ? 'text-gray-800' : 'text-white'} />
              {cartCount > 0 && <span className="absolute -top-2 -right-3 bg-[#D4AF37] text-black w-5 h-5 rounded-full text-xs flex items-center justify-center">{cartCount}</span>}
            </Link>

            {isLoggedIn ? (
              <button
                onClick={onLogout}
                className={`p-2 rounded-lg transition-all hover:bg-opacity-20 hover:bg-gray-500 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}
                aria-label="Profile"
                title="Logout"
              >
                <User size={20} />
              </button>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className={`p-2 rounded-lg transition-all hover:bg-opacity-20 hover:bg-gray-500 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}
                aria-label="Login"
              >
                <LogIn size={20} />
              </button>
            )}

            <button className="md:hidden" onClick={() => setOpenMenu((s) => !s)} aria-label="menu">
              {openMenu ? <X size={20} className={theme === 'light' ? 'text-gray-800' : 'text-white'} /> : <Menu size={20} className={theme === 'light' ? 'text-gray-800' : 'text-white'} />}
            </button>
          </div>
        </div>
      </div>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
        theme={theme}
      />

      {openMenu && (
        <div className={`md:hidden border-t ${theme === 'light' ? 'border-gray-300' : 'border-white/10'}`}>
          <div className={`flex flex-col max-w-7xl mx-auto px-4 py-3 gap-3 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>
            <Link to="/men">Men</Link>
            <Link to="/women">Women</Link>
            <Link to="/kids">Kids</Link>
            <Link to="/accessories">Accessories</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

const SkeletonProduct = () => (
  <div className="p-4 bg-[#0f2438] rounded-2xl space-y-3">
    <div className="w-full h-64 rounded skeleton"></div>
    <div className="h-4 w-3/4 skeleton rounded"></div>
    <div className="h-4 w-1/2 skeleton rounded"></div>
    <div className="h-10 w-full skeleton rounded"></div>
  </div>
);

const ProductCard = ({ p, onAdd, theme }) => {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd(p);
    setAdded(true);
    toast.success("Item added to cart 🛒");
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className={`border rounded-2xl overflow-hidden ${theme === 'light' ? 'bg-[#FEF9E7] border-[#D4AF37]' : 'bg-[#102549]/90 border-[#D4AF37]'} shadow-lg transition-all duration-300 backdrop-blur-sm`}
      layout
      key={p.id}
    >
      <img src={p.img} alt={p.name} className="w-full h-64 object-cover" />
      <div className="p-4">
        <StarRating rating={p.rating} />
        <div className={`text-xs font-medium ${p.stock < 10 ? 'text-red-400' : 'text-green-400'}`}>Only {p.stock} left</div>
        <div className={`mt-1 font-semibold ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{p.name}</div>
        <div className="text-[#D4AF37]">{formatINR(p.price)}</div>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }} 
          onClick={handleAdd} 
          className={`mt-3 w-full py-2 rounded-xl font-semibold transition transform ${added ? 'bg-green-600 text-white' : 'bg-[#D4AF37] text-black hover:bg-[#b8932e]'}`}
        >
          {added ? '✔ Added' : 'Add to cart'}
        </motion.button>
      </div>
    </motion.div>
  );
};

const ProductGrid = ({ items, addToCart, theme }) => {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 pt-28 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonProduct key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-28 pb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((p) => (
          <ProductCard key={p.id} p={p} onAdd={addToCart} theme={theme} />
        ))}
      </div>
    </div>
  );
};

const CartPage = ({ cart, removeItem, changeQty }) => {
  const [orderPlaced, setOrderPlaced] = useState(false);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (orderPlaced) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-28 pb-8 flex flex-col items-center text-center">
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1 }}
          className="w-64 h-40 mb-6"
        >
          <img
            src="https://cdn-icons-png.flaticon.com/512/1995/1995528.png"
            alt="Delivery Truck"
            className="w-full h-full object-contain animate-bounce"
          />
        </motion.div>
        <h2 className="text-3xl font-bold text-[#D4AF37] mb-2">Order Placed!</h2>
        <p className="text-gray-300 mb-4">Your drip is on the way 🛍️🚚</p>
        <Link
          to="/"
          className="px-6 py-2 bg-[#D4AF37] text-black font-semibold rounded-lg hover:scale-105 transition"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pt-28 pb-8">
      <h2 className="text-2xl font-bold mb-4">Your Cart</h2>
      {cart.length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        <div className="space-y-3">
          {cart.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-3 border rounded-lg bg-[#102549] border-[#D4AF37]">
              <div className="flex items-center gap-3">
                <img src={c.img} alt={c.name} className="w-16 h-16 object-cover rounded" />
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-sm text-gray-300">{formatINR(c.price)}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border rounded">
                  <button onClick={() => changeQty(c.id, c.qty - 1)} className="px-3">-</button>
                  <div className="px-3">{c.qty}</div>
                  <button onClick={() => changeQty(c.id, c.qty + 1)} className="px-3">+</button>
                </div>
                <div className="font-semibold">{formatINR(c.price * c.qty)}</div>
                <button onClick={() => removeItem(c.id)} className="px-3 py-1 rounded bg-red-600 text-white">Remove</button>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between p-4 bg-[#102549] border-[#D4AF37] rounded">
            <div>
              <div className="text-sm text-gray-300">Total</div>
              <div className="text-2xl font-bold">{formatINR(total)}</div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 rounded bg-[#D4AF37] text-black font-bold hover:bg-[#b8932e]"
              onClick={() => setOrderPlaced(true)}
            >
              Place Order
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};

const Home = ({ addToCart, theme }) => {
  const carouselImages = [
    "https://images.unsplash.com/photo-1520975915443-9d6f9b8f2d3a?w=1600&q=80",
    "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=1600&q=80",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&q=80",
    "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=1600&q=80"
  ];
  const [index, setIndex] = React.useState(0);
  React.useEffect(() => {
    const i = setInterval(() => setIndex((p) => (p + 1) % carouselImages.length), 2000);
    return () => clearInterval(i);
  }, []);

  const scrollRow = (id, dir) => {
    const el = document.getElementById(id);
    if (el) el.scrollBy({ left: dir === "left" ? -300 : 300, behavior: "smooth" });
  };

  return (
    <div className="pt-28">
      {/* Luxury Video Hero */}
      <section className="relative h-[70vh] w-full overflow-hidden rounded-b-3xl">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover brightness-50"
          src="https://cdn.coverr.co/videos/coverr-fashion-models-showcasing-elegant-outfits-9178/1080p.mp4"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-5xl md:text-7xl font-extrabold text-[#D4AF37] drop-shadow-lg"
          >
            DripKart
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2 }}
            className="mt-4 text-lg md:text-2xl text-gray-200"
          >
            Luxury Fashion • Feel The Drip
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.4, duration: 0.6 }}
            className="mt-6"
          >
            <Link
              to="/men"
              className="px-8 py-3 bg-[#D4AF37] text-black font-bold rounded-full shadow-lg hover:scale-105 transition"
            >
              Shop Now
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Men Slider */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-3"><h2 className="text-2xl font-bold">Men's Picks</h2><Link to="/men" className="text-sm text-[#D4AF37] hover:underline">View all</Link></div>
          <div className="flex gap-2">
            <button
              onClick={() => scrollRow("menRow", "left")}
              className="w-10 h-10 rounded-full bg-[#D4AF37] text-black font-bold flex items-center justify-center shadow-lg hover:scale-110 transition"
            >←</button>
            <button
              onClick={() => scrollRow("menRow", "right")}
              className="w-10 h-10 rounded-full bg-[#D4AF37] text-black font-bold flex items-center justify-center shadow-lg hover:scale-110 transition"
            >→</button>
          </div>
        </div>
        <div id="menRow" className="flex gap-4 overflow-x-auto py-6 bg-transparent">
          {products.men.slice(0, 10).map((p) => (
            <div key={p.id} className="min-w-[280px] my-4">
              <ProductCard p={p} onAdd={addToCart} theme={theme} />
            </div>
          ))}
        </div>
      </div>

      {/* Women Slider */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-3"><h2 className="text-2xl font-bold">Women's Picks</h2><Link to="/women" className="text-sm text-[#D4AF37] hover:underline">View all</Link></div>
          <div className="flex gap-2">
            <button
              onClick={() => scrollRow("womenRow", "left")}
              className="w-10 h-10 rounded-full bg-[#D4AF37] text-black font-bold flex items-center justify-center shadow-lg hover:scale-110 transition"
            >←</button>
            <button
              onClick={() => scrollRow("womenRow", "right")}
              className="w-10 h-10 rounded-full bg-[#D4AF37] text-black font-bold flex items-center justify-center shadow-lg hover:scale-110 transition"
            >→</button>
          </div>
        </div>
        <div id="womenRow" className="flex gap-4 overflow-x-auto py-6 bg-transparent">
          {products.women.slice(0, 10).map((p) => (
            <div key={p.id} className="min-w-[280px] my-4">
              <ProductCard p={p} onAdd={addToCart} theme={theme} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [cart, setCart] = useState([]);
  const [theme, setTheme] = useState('dark');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = (email) => {
    setIsLoggedIn(true);
    setUserEmail(email);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail("");
    toast.success("Logged out successfully");
  };

  // Add to cart: increments qty when item already exists
  function addToCart(item) {
    setCart((prev) => {
      const exists = prev.find((p) => p.id === item.id);
      if (exists) {
        return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }

  function removeItem(id) {
    setCart((prev) => prev.filter((p) => p.id !== id));
  }

  function changeQty(id, qty) {
    setCart((prev) => prev.map((p) => (p.id === id ? { ...p, qty: Math.max(1, qty) } : p)));
  }

  return (
    <Router>
      <Toaster position="top-center" />
      <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-[#FEF9E7] text-gray-800' : 'bg-[#071A3A] text-white'}`}>
        <Navbar 
          cartCount={cart.reduce((s, i) => s + i.qty, 0)} 
          theme={theme} 
          toggleTheme={toggleTheme}
          isLoggedIn={isLoggedIn}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />

        <Routes>
          <Route path="/" element={<Home addToCart={addToCart} theme={theme} />} />
          <Route path="/men" element={<ProductGrid items={products.men} addToCart={addToCart} theme={theme} />} />
          <Route path="/women" element={<ProductGrid items={products.women} addToCart={addToCart} theme={theme} />} />
          <Route path="/kids" element={<ProductGrid items={products.kids} addToCart={addToCart} theme={theme} />} />
          <Route path="/accessories" element={<ProductGrid items={products.accessories} addToCart={addToCart} theme={theme} />} />
          <Route path="/cart" element={<CartPage cart={cart} removeItem={removeItem} changeQty={changeQty} />} />
        </Routes>

        <section className={`py-16 mt-10 ${theme === 'light' ? 'bg-[#F5F0E1]' : 'bg-[#0A1B3A]'}`}>
  <div className="max-w-6xl mx-auto px-4 text-center">
    <h2 className="text-3xl font-bold text-[#D4AF37] mb-4">About DripKart</h2>
    <p className={`text-lg leading-relaxed max-w-3xl mx-auto ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
      DripKart is your destination for premium fashion inspired by runway trends
      and luxury streetwear culture. We believe everyone deserves to feel iconic
      and confident — without compromising style.
    </p>
    <p className={`mt-4 text-sm max-w-2xl mx-auto ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
      From bold men's collections to elegant women's wear and stylish accessories,
      every piece is curated to elevate your drip and unleash your confidence.
      Dress Sharp. Live Bold.
    </p>
  </div>
</section>

<footer className={`py-8 text-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>© {new Date().getFullYear()} DripKart</footer>
      </div>
    </Router>
  );
}

// removed temporary Hero injection

