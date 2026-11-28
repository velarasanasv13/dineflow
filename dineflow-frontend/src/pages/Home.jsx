import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCategories, getDishes } from '../api/menu';
import { placeOrder } from '../api/orders';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  HiOutlineSearch, 
  HiOutlineUser, 
  HiOutlineShoppingBag, 
  HiOutlineClock, 
  HiOutlineFire, 
  HiOutlinePlus, 
  HiOutlineMinus, 
  HiOutlineTrash, 
  HiOutlineLockClosed, 
  HiOutlineChatAlt2,
  HiOutlineX,
  HiOutlineSparkles,
  HiOutlineCheckCircle
} from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Home() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { 
    customerName, 
    setCustomerName, 
    cartCount, 
    cartSubtotal,
    gstAmount,
    grandTotal, 
    addToCart, 
    decrementItem, 
    removeFromCart, 
    getItemQuantity,
    itemsList,
    clearCart,
    sessionId
  } = useCart();

  // Data state
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const tables = ['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06', 'T-07', 'T-08'];
  const [selectedTable, setSelectedTable] = useState('T-01');
  const [loading, setLoading] = useState(true);

  // Filter state
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [dietaryFilter, setDietaryFilter] = useState('ALL'); // 'ALL', 'VEG', 'NON_VEG'
  const [search, setSearch] = useState('');

  // Cart Drawer & Order placing
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [guestName, setGuestName] = useState(customerName || '');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Admin Login Modal
  const [searchParams, setSearchParams] = useSearchParams();
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);

  useEffect(() => {
    if (searchParams.get('admin') === 'true') {
      setAdminUsername('admin');
      setAdminPassword('admin123');
      setIsAdminModalOpen(true);
      searchParams.delete('admin');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [catsData, dishesData] = await Promise.all([
          getCategories(true),
          getDishes({ available: true })
        ]);
        setCategories(catsData || []);
        setDishes(dishesData || []);
      } catch (err) {
        console.error('Failed to load menu data:', err);
        toast.error('Failed to load menu items.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const closeAdminModal = () => {
    setIsAdminModalOpen(false);
    setAdminUsername('');
    setAdminPassword('');
    setAdminError('');
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoggingIn(true);
    try {
      await login(adminUsername.trim(), adminPassword);
      closeAdminModal();
      toast.success('Admin login successful!');
      navigate('/admin/dashboard');
    } catch (err) {
      setAdminError('Invalid admin username or password');
    } finally {
      setAdminLoggingIn(false);
    }
  };

  const handlePlaceOrderNow = async (e) => {
    if (e) e.preventDefault();
    const finalName = guestName.trim() || 'Guest Customer';
    setCustomerName(finalName);

    if (itemsList.length === 0) {
      toast.error('Please add at least one dish to your order');
      return;
    }

    try {
      setIsSubmittingOrder(true);
      const payload = {
        tableNumber: selectedTable,
        customerName: finalName,
        customerSessionId: sessionId,
        specialInstructions: specialInstructions.trim(),
        items: itemsList.map((item) => ({
          dishId: item.dish.id,
          quantity: item.quantity,
          specialNotes: item.specialNotes || '',
        })),
      };

      const order = await placeOrder(payload);
      toast.success(`🎉 Order #${order.orderNumber} placed for Table ${selectedTable}!`);
      clearCart();
      setIsCartOpen(false);
      navigate(`/order/track/${order.orderNumber}`);
    } catch (err) {
      console.error('Order placement error:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to place order';
      toast.error(msg);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Filtered dishes
  const filteredDishes = dishes.filter((dish) => {
    const matchesCat = activeCategory === 'ALL' || dish.categoryId?.toString() === activeCategory;
    const matchesDiet =
      dietaryFilter === 'ALL' ||
      (dietaryFilter === 'VEG' && (dish.dietaryType === 'VEG' || dish.dietaryType === 'VEGAN')) ||
      (dietaryFilter === 'NON_VEG' && dish.dietaryType === 'NON_VEG');
    const matchesSearch =
      !search ||
      dish.name?.toLowerCase().includes(search.toLowerCase()) ||
      dish.description?.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesDiet && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-28 text-slate-900">
      {/* ── Top Navigation Bar ───────────────────────────────────────────── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-black text-lg sm:text-xl shadow-md flex-shrink-0">
              🍽️
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-slate-900 text-base sm:text-xl tracking-tight">DineFlow</span>
                <span className="bg-orange-100 text-orange-800 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full border border-orange-200 hidden sm:inline-block">
                  Dine-In &bull; Instant Kitchen
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">Real-time table ordering &amp; kitchen display</p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Table Selector */}
            <div className="flex items-center gap-1 bg-slate-100 px-2 sm:px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500">🪑</span>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold text-slate-800 outline-none cursor-pointer"
                title="Select your dining table"
              >
                {tables.map((t) => (
                  <option key={t} value={t}>
                    Table {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile / Tablet Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="lg:hidden relative p-2 sm:p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 transition border border-orange-200 flex items-center gap-1.5"
              title="View Cart"
            >
              <HiOutlineShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-600 text-white rounded-full text-[11px] font-black flex items-center justify-center shadow-md animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

            {/* 🛡️ TOP RIGHT CORNER: ADMIN LOGIN ICON */}
            <button
              onClick={() => {
                setAdminUsername('admin');
                setAdminPassword('admin123');
                setAdminError('');
                setIsAdminModalOpen(true);
              }}
              title="Admin & Staff Login (Add items, Kitchen KDS, Billing)"
              className="flex items-center gap-1 sm:gap-1.5 py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-sm transition hover:scale-105"
            >
              <HiOutlineLockClosed className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Container (Fluid Desktop Grid + Mobile Stack) ───────────── */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5 sm:space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-4 sm:p-7 rounded-2xl sm:rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-orange-500 text-white uppercase tracking-wider">
                Table {selectedTable}
              </span>
              <span className="text-xs text-orange-300 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Kitchen Online &bull; Live Ordering
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight">
              Order Delicious Food Direct to Your Table 🍕🍛
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Browse dishes below, add special instructions, and send your ticket straight to our live kitchen chefs. No registration required.
            </p>
          </div>

          <div className="w-full md:w-auto flex items-center gap-2">
            <input
              type="text"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                setCustomerName(e.target.value);
              }}
              placeholder="Your Name (e.g. Rahul)"
              className="w-full md:w-48 px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-xl text-xs sm:text-sm text-white placeholder-slate-400 font-semibold outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        {/* ── 2-Column Responsive Layout: Menu on Left, Desktop Cart on Right ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Search, Filters, Categories & Dishes */}
          <div className="lg:col-span-8 space-y-5">
            {/* Search & Dietary Filters */}
            <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <HiOutlineSearch className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dishes (e.g. Biryani, Paneer Tikka, Kulfi, Mojito)..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none font-medium"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-slate-400 hover:text-slate-600 font-semibold"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Quick Dietary Filters */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setDietaryFilter('ALL')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    dietaryFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All Items ({dishes.length})
                </button>

                <button
                  onClick={() => setDietaryFilter('VEG')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    dietaryFilter === 'VEG'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Vegetarian Only</span>
                </button>

                <button
                  onClick={() => setDietaryFilter('NON_VEG')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    dietaryFilter === 'NON_VEG'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span>Non-Veg Only</span>
                </button>
              </div>
            </div>

            {/* Categories Navigation Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
              <button
                onClick={() => setActiveCategory('ALL')}
                className={`pb-2.5 px-3.5 text-xs sm:text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                  activeCategory === 'ALL'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                All Categories ({dishes.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id.toString())}
                  className={`pb-2.5 px-3.5 text-xs sm:text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                    activeCategory === c.id.toString()
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Dishes Grid */}
            {loading ? (
              <div className="py-20 text-center">
                <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-600">Loading delicious dishes...</p>
              </div>
            ) : filteredDishes.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400">
                <p className="text-base font-semibold">No dishes found matching your selection.</p>
                <p className="text-xs mt-1">Try clearing search or picking another category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredDishes.map((dish) => {
                  const qty = getItemQuantity(dish.id);
                  const isVeg = dish.dietaryType === 'VEG' || dish.dietaryType === 'VEGAN';

                  return (
                    <div
                      key={dish.id}
                      className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-orange-200 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative">
                          <img
                            src={dish.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'}
                            alt={dish.name}
                            className="w-full h-40 sm:h-36 rounded-xl object-cover shadow-inner border border-slate-100"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600';
                            }}
                          />
                          <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1.5">
                            <span className={`w-3 h-3 border-2 rounded-xs flex items-center justify-center ${
                              isVeg ? 'border-emerald-600' : 'border-rose-600'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                              {dish.categoryName || 'Main'}
                            </span>
                          </div>

                          {dish.spicyLevel > 0 && (
                            <div className="absolute top-2.5 right-2.5 bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] font-bold text-white flex items-center gap-1">
                              <span>🌶️</span>
                              <span>Level {dish.spicyLevel}</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-3">
                          <h3 className="font-extrabold text-slate-900 text-base leading-snug line-clamp-1">
                            {dish.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                            {dish.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-base font-black text-slate-900">₹{dish.price?.toFixed(2)}</span>
                          {dish.prepTimeMinutes && (
                            <span className="text-[11px] text-slate-400 ml-2 inline-flex items-center gap-0.5">
                              <HiOutlineClock className="w-3.5 h-3.5" />
                              {dish.prepTimeMinutes}m
                            </span>
                          )}
                        </div>

                        {/* Stepper or Add button */}
                        {qty === 0 ? (
                          <button
                            onClick={() => addToCart(dish)}
                            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1"
                          >
                            <HiOutlinePlus className="w-3.5 h-3.5" />
                            <span>ADD</span>
                          </button>
                        ) : (
                          <div className="flex items-center bg-orange-50 border border-orange-200 rounded-xl px-2 py-1">
                            <button
                              onClick={() => decrementItem(dish.id)}
                              className="p-1 text-orange-700 hover:text-orange-950 font-bold"
                            >
                              <HiOutlineMinus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-black text-orange-950">
                              {qty}
                            </span>
                            <button
                              onClick={() => addToCart(dish)}
                              className="p-1 text-orange-700 hover:text-orange-950 font-bold"
                            >
                              <HiOutlinePlus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: DESKTOP PERSISTENT ORDER SUMMARY & CHECKOUT PANEL */}
          <div className="hidden lg:block lg:col-span-4 sticky top-20 self-start">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <span>🛒</span>
                    Table Order Summary
                  </h2>
                  <p className="text-xs text-orange-300 font-medium">Table {selectedTable}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 font-bold">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Guest Name input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      setCustomerName(e.target.value);
                    }}
                    placeholder="Enter name (e.g. Rahul Verma)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                {itemsList.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">
                    <span className="text-4xl block mb-2">🍽️</span>
                    <p className="text-sm font-semibold text-slate-700">Your table cart is empty</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                      Click the <strong className="text-orange-600">+ ADD</strong> button on any dish to start your order.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Cart Items list */}
                    <div className="space-y-3 max-h-72 overflow-y-auto divide-y divide-slate-100 pr-1">
                      {itemsList.map(({ dish, quantity }) => (
                        <div key={dish.id} className="pt-2.5 first:pt-0 flex items-center justify-between gap-2 text-xs">
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 truncate">{dish.name}</p>
                            <p className="text-slate-400 text-[11px]">₹{dish.price?.toFixed(2)} each</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="flex items-center bg-slate-100 rounded-lg px-2 py-0.5">
                              <button
                                onClick={() => decrementItem(dish.id)}
                                className="p-0.5 text-slate-600 hover:text-slate-900"
                              >
                                <HiOutlineMinus className="w-3 h-3" />
                              </button>
                              <span className="w-5 text-center text-xs font-bold text-slate-900">
                                {quantity}
                              </span>
                              <button
                                onClick={() => addToCart(dish)}
                                className="p-0.5 text-slate-600 hover:text-slate-900"
                              >
                                <HiOutlinePlus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="font-bold text-slate-900 w-14 text-right">
                              ₹{(dish.price * quantity).toFixed(2)}
                            </span>

                            <button
                              onClick={() => removeFromCart(dish.id)}
                              className="text-slate-400 hover:text-rose-500 p-1"
                              title="Remove item"
                            >
                              <HiOutlineTrash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Special Instructions */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Cooking Instructions (Optional)
                      </label>
                      <input
                        type="text"
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        placeholder="e.g. Less spicy, extra onions, no mayo"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-orange-400"
                      />
                    </div>

                    {/* Invoice Breakdown */}
                    <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Items Subtotal:</span>
                        <span className="font-semibold text-slate-800">₹{cartSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>5% GST (2.5% CGST + 2.5% SGST):</span>
                        <span className="font-semibold text-slate-800">₹{gstAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                        <span>Grand Total:</span>
                        <span className="text-orange-600">₹{grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      onClick={handlePlaceOrderNow}
                      disabled={isSubmittingOrder || itemsList.length === 0}
                      className="w-full bg-orange-600 hover:bg-orange-700 active:bg-orange-800 disabled:opacity-50 text-white font-extrabold py-3 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition"
                    >
                      {isSubmittingOrder ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Dispatching to Kitchen...</span>
                        </>
                      ) : (
                        <span>Send Order to Kitchen &bull; ₹{grandTotal.toFixed(2)}</span>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── MOBILE / TABLET FLOATING CART BAR (< lg) ────────────────────── */}
      {cartCount > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 z-40 bg-gradient-to-t from-white via-white/95 to-transparent pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3.5 rounded-2xl shadow-2xl flex items-center justify-between transition transform hover:scale-[1.01]"
            >
              <div className="text-left">
                <span className="text-[11px] uppercase tracking-wider font-bold opacity-90 block">
                  {cartCount} {cartCount === 1 ? 'Dish' : 'Dishes'} in Cart &bull; Table {selectedTable}
                </span>
                <span className="text-base font-black">₹{grandTotal.toFixed(2)}</span>
                <span className="text-[10px] opacity-80 ml-1.5">(incl. 5% GST)</span>
              </div>

              <div className="flex items-center gap-1.5 font-bold text-sm bg-white/20 px-3.5 py-1.5 rounded-xl">
                <span>Review &amp; Place Order</span>
                <span>&rarr;</span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ── MOBILE / TABLET CART DRAWER MODAL (< lg) ────────────────────── */}
      {isCartOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl animate-slideLeft">
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Your Dining Cart</h2>
                <p className="text-xs text-orange-600 font-bold">Table {selectedTable}</p>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200"
              >
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            {/* Items List */}
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {/* Customer Name Input */}
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 space-y-1.5">
                <label className="text-xs font-bold text-orange-950 flex items-center gap-1.5">
                  <HiOutlineUser className="w-4 h-4 text-orange-600" />
                  <span>Your Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setCustomerName(e.target.value);
                  }}
                  placeholder="Enter your name (e.g. Rahul, Priya)"
                  className="w-full bg-white border border-orange-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              {itemsList.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <span className="text-4xl block mb-2">🛒</span>
                  <p className="text-sm font-semibold">Your cart is empty.</p>
                </div>
              ) : (
                <div className="space-y-3 divide-y divide-slate-100">
                  {itemsList.map(({ dish, quantity }) => (
                    <div key={dish.id} className="pt-3 first:pt-0 flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{dish.name}</p>
                        <p className="text-xs text-slate-500">₹{dish.price?.toFixed(2)} each</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-slate-100 rounded-lg px-2 py-1">
                          <button
                            onClick={() => decrementItem(dish.id)}
                            className="p-0.5 text-slate-600 hover:text-slate-900"
                          >
                            <HiOutlineMinus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-slate-900">
                            {quantity}
                          </span>
                          <button
                            onClick={() => addToCart(dish)}
                            className="p-0.5 text-slate-600 hover:text-slate-900"
                          >
                            <HiOutlinePlus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-xs font-extrabold text-slate-900 w-14 text-right">
                          ₹{(dish.price * quantity).toFixed(2)}
                        </span>

                        <button
                          onClick={() => removeFromCart(dish.id)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Special Instructions */}
              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                  <HiOutlineChatAlt2 className="w-4 h-4 text-slate-500" />
                  <span>Special Cooking Instructions (Optional)</span>
                </label>
                <textarea
                  rows="2"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g. Less spicy, no onions, extra crispy, etc."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              {/* Total Calculation */}
              <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-200">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Items Subtotal:</span>
                  <span className="font-semibold text-slate-900">₹{cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>5% GST (2.5% CGST + 2.5% SGST):</span>
                  <span className="font-semibold text-slate-900">₹{gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Grand Total:</span>
                  <span className="text-orange-600">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="p-4 border-t border-slate-200 bg-white">
              <button
                onClick={handlePlaceOrderNow}
                disabled={isSubmittingOrder || itemsList.length === 0}
                className="w-full bg-orange-600 hover:bg-orange-700 active:bg-orange-800 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition"
              >
                {isSubmittingOrder ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Sending to Kitchen...</span>
                  </>
                ) : (
                  <span>Send Order to Kitchen &bull; ₹{grandTotal.toFixed(2)}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 🛡️ Admin Login Modal (Triggered by Top Right Icon) ─────────── */}
      {isAdminModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeAdminModal}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 relative border border-slate-100 mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeAdminModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
            >
              <HiOutlineX className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center mx-auto mb-2 text-xl shadow-md">
                🔐
              </div>
              <h2 className="text-lg font-bold text-slate-900">Admin &amp; Staff Login</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Staff access only &bull; Enter credentials to access dashboard
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Username</label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="Enter username"
                  autoFocus
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              {adminError && (
                <div className="bg-rose-50 text-rose-700 text-xs p-2 rounded-lg font-semibold text-center border border-rose-200">
                  {adminError}
                </div>
              )}

              {/* Demo credentials helper pill */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-center">
                <span className="text-amber-800 font-semibold block text-[11px] mb-1">
                  🔑 Demo Admin Credentials:
                </span>
                <div className="flex items-center justify-center gap-2 font-mono text-xs font-bold text-slate-800">
                  <span className="bg-white px-2.5 py-0.5 rounded border border-amber-300 shadow-xs">admin</span>
                  <span className="text-amber-400">/</span>
                  <span className="bg-white px-2.5 py-0.5 rounded border border-amber-300 shadow-xs">admin123</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={adminLoggingIn}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-md"
              >
                {adminLoggingIn ? 'Verifying...' : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
