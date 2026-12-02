import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  LogOut,
  Minus,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { canteenService, HERO_IMAGE } from '../services/canteenService';
import {
  MENU_CATEGORIES,
  type CartItem,
  type MenuCategory,
  type MenuItem,
  type Order,
  type PaymentMethod,
  type PickupSlot,
  type UserSession,
} from '../types/canteen';
import {
  formatDateTime,
  formatDOB,
  formatINR,
  formatTimeOnly,
} from '../utils/formatters';
import { CartDrawer } from './CartDrawer';
import { DemoCheckoutModal } from './DemoCheckoutModal';
import { EReceiptModal } from './EReceiptModal';
import { FoodImage } from './FoodImage';
import { OrderStatusStepper } from './OrderStatusStepper';
import { VegIndicator } from './VegIndicator';

type StudentTab = 'menu' | 'orders' | 'profile';

interface StudentPortalProps {
  session: UserSession;
  menu: MenuItem[];
  orders: Order[];
  onLogout: () => void;
  onOpenVerifyPage: (orderId: string) => void;
  onNotify: (message: string) => void;
}

export function StudentPortal({
  session,
  menu,
  orders,
  onLogout,
  onOpenVerifyPage,
  onNotify,
}: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState<StudentTab>('menu');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Checkout State
  const [cartMap, setCartMap] = useState<Record<string, number>>({});
  const [pickupSlot, setPickupSlot] = useState<PickupSlot>('ASAP');
  const [cookingInstructions, setCookingInstructions] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeReceiptId, setActiveReceiptId] = useState<string | null>(null);

  const studentSin = (session.sinNumber || '').toUpperCase();

  // Orders belonging to this student (sorted newest first)
  const myOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.studentSin.toUpperCase() === studentSin
      ),
    [orders, studentSin]
  );

  const activeOrders = useMemo(
    () => myOrders.filter((order) => order.status !== 'Completed'),
    [myOrders]
  );

  const completedOrders = useMemo(
    () => myOrders.filter((order) => order.status === 'Completed'),
    [myOrders]
  );

  const totalSpent = useMemo(
    () => myOrders.reduce((sum, order) => sum + order.totalAmount, 0),
    [myOrders]
  );

  // Build live cart items synchronized with latest menu prices & stock
  const cartItems: CartItem[] = useMemo(() => {
    const result: CartItem[] = [];
    for (const [itemId, quantity] of Object.entries(cartMap)) {
      if (quantity <= 0) continue;
      const item = menu.find((entry) => entry.id === itemId);
      if (item && item.inStock) {
        result.push({ item, quantity });
      }
    }
    return result;
  }, [cartMap, menu]);

  const cartTotalCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const cartTotalPrice = useMemo(
    () =>
      cartItems.reduce(
        (sum, entry) => sum + entry.item.price * entry.quantity,
        0
      ),
    [cartItems]
  );

  // Filtered Menu
  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (vegOnly && !item.isVeg) {
        return false;
      }
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [menu, selectedCategory, vegOnly, searchQuery]);

  const activeReceiptOrder = useMemo(
    () => orders.find((order) => order.id === activeReceiptId) || null,
    [orders, activeReceiptId]
  );

  const handleUpdateQty = (itemId: string, delta: number) => {
    const menuItem = menu.find((m) => m.id === itemId);
    if (!menuItem) return;
    if (delta > 0 && !menuItem.inStock) {
      onNotify(`${menuItem.name} is currently sold out.`);
      return;
    }
    setCartMap((prev) => {
      const nextQty = (prev[itemId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCartMap((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  };

  const handleConfirmDemoPayment = (paymentMethod: PaymentMethod) => {
    if (cartItems.length === 0) return;

    const newOrder = canteenService.createOrder({
      studentName: session.fullName,
      studentSin,
      studentDob: session.dob,
      items: cartItems.map(({ item, quantity }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        quantity,
        isVeg: item.isVeg,
      })),
      totalAmount: cartTotalPrice,
      paymentMethod,
      pickupSlot,
      cookingInstructions,
    });

    setCartMap({});
    setCookingInstructions('');
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setActiveReceiptId(newOrder.id);
    onNotify(`Order ${newOrder.id} placed! Sent live to kitchen.`);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E7E5E4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="font-display text-xl font-extrabold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Canteen<span className="text-[#EA580C]">X</span>
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Student Portal Navigation"
            className="flex items-center gap-5 sm:gap-7 text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'menu'
                  ? 'border-[#EA580C] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'orders'
                  ? 'border-[#EA580C] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              My Orders{activeOrders.length > 0 ? ` (${activeOrders.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-[#EA580C] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="hidden sm:inline-block py-1 border-b-2 border-transparent text-[#57534E] hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Logout
            </button>
          </nav>

          {/* Zone 3: Single Primary Action (Cart Tray) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="h-10 px-4 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Tray</span>
              {cartTotalCount > 0 && (
                <span className="font-mono text-xs tabular-nums pl-1.5 ml-0.5 border-l border-white/30">
                  {cartTotalCount} · {formatINR(cartTotalPrice)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'menu' && (
          <div className="space-y-10">
            {/* Editorial Storefront Hero Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#78716C]">
                    Welcome back, {session.fullName} ·{' '}
                    <span className="font-mono text-[#1C1917]">{studentSin}</span>
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917] mt-2.5 leading-[1.15] text-balance">
                    Hot from the CanteenX kitchen, ready at your break.
                  </h1>
                  <p className="text-[15px] text-[#57534E] mt-3 max-w-xl leading-relaxed">
                    Order South Indian breakfast, steaming Maggi, tandoori kathi
                    rolls, hearty thalis, and kulhad chai. Track kitchen status
                    in real time and collect with your QR E-Receipt.
                  </p>
                </div>

                {/* Contextual Active Order Strip (if student has an ongoing order) */}
                {activeOrders.length > 0 ? (
                  <div className="mt-7 pt-5 border-t border-[#E7E5E4] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#57534E]">
                        Active Order{' '}
                        <span className="font-mono font-semibold text-[#1C1917]">
                          {activeOrders[0].id}
                        </span>{' '}
                        · Pickup: {activeOrders[0].pickupSlot}
                      </p>
                      <p className="text-sm font-semibold text-[#EA580C] mt-0.5">
                        Status: {activeOrders[0].status}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveReceiptId(activeOrders[0].id)}
                      className="h-10 px-4 rounded-lg border border-[#1C1917] bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Track &amp; View QR Receipt</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-7 pt-5 border-t border-[#E7E5E4] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#57534E]">
                    <span>Main Block Counter</span>
                    <span aria-hidden="true">·</span>
                    <span>Pickup slots: ASAP, 11:00 AM, 1:15 PM, 4:00 PM</span>
                    <span aria-hidden="true">·</span>
                    <span>Instant QR E-Receipt</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-0">
                <FoodImage
                  src={HERO_IMAGE}
                  alt="CanteenX freshly served Indian meals"
                  className="w-full h-full lg:h-full object-cover"
                  objectPosition="50% 60%"
                />
              </div>
            </section>

            {/* Menu Controls: Search, Categories, Veg-Only Filter */}
            <section aria-label="Menu Filters" className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Search Input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dosa, maggi, kathi roll, chai..."
                    aria-label="Search canteen menu"
                    className="w-full h-11 pl-10 pr-4 rounded-lg border border-[#D6D3D1] bg-white text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#EA580C] transition-colors"
                  />
                </div>

                {/* Veg-Only Interactive Toggle */}
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={vegOnly}
                    onClick={() => setVegOnly((prev) => !prev)}
                    className={`h-11 px-4 rounded-lg border text-sm font-medium inline-flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                      vegOnly
                        ? 'bg-[#F0FDF4] border-[#16A34A] text-[#15803D]'
                        : 'bg-white border-[#D6D3D1] text-[#1C1917] hover:bg-[#F5F2EC]'
                    }`}
                  >
                    <VegIndicator isVeg={true} />
                    <span>Veg Only</span>
                    <span
                      className={`w-8 h-4.5 rounded-full transition-colors flex items-center px-0.5 ${
                        vegOnly ? 'bg-[#16A34A]' : 'bg-[#D6D3D1]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                          vegOnly ? 'translate-x-3.5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Menu Categories"
                className="flex items-center gap-2 overflow-x-auto pb-1"
              >
                {(['All', ...MENU_CATEGORIES] as const).map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#1C1917] text-white'
                          : 'bg-white border border-[#E7E5E4] text-[#57534E] hover:text-[#1C1917] hover:border-[#D6D3D1]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Menu Grid */}
            <section aria-label="Canteen Menu Items">
              <div className="flex items-baseline justify-between mb-5">
                <h2 className="font-display text-xl font-bold text-[#1C1917]">
                  {selectedCategory === 'All'
                    ? "Today's Full Menu"
                    : selectedCategory}
                </h2>
                <p className="text-xs text-[#78716C] tabular-nums">
                  Showing {filteredMenu.length}{' '}
                  {filteredMenu.length === 1 ? 'dish' : 'dishes'}
                </p>
              </div>

              {filteredMenu.length === 0 ? (
                <div className="bg-white border border-[#E7E5E4] rounded-xl p-12 text-center">
                  <UtensilsCrossed className="w-8 h-8 text-[#A8A29E] mx-auto mb-3" />
                  <h3 className="font-display text-base font-semibold text-[#1C1917]">
                    No matching dishes found
                  </h3>
                  <p className="text-sm text-[#57534E] mt-1">
                    Try clearing your search term or switching off the Veg Only
                    filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setVegOnly(false);
                    }}
                    className="mt-5 h-10 px-4 rounded-lg border border-[#D6D3D1] bg-white hover:bg-[#F5F2EC] text-sm font-medium text-[#1C1917] transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMenu.map((item) => {
                    const qty = cartMap[item.id] || 0;
                    const soldOut = !item.inStock;

                    return (
                      <article
                        key={item.id}
                        className={`bg-white border border-[#E7E5E4] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 ${
                          soldOut
                            ? 'opacity-75'
                            : 'hover:-translate-y-0.5 hover:border-[#D6D3D1]'
                        }`}
                      >
                        {/* 4:3 Dish Photo */}
                        <div className="relative aspect-[4/3] bg-[#F5F2EC] overflow-hidden">
                          <FoodImage
                            src={item.imageUrl}
                            alt={item.name}
                            objectPosition={item.imagePosition || '50% 50%'}
                            categoryLabel={item.category}
                            className={`w-full h-full ${
                              soldOut ? 'grayscale-[60%]' : ''
                            }`}
                          />
                          {soldOut && (
                            <div className="absolute inset-0 bg-[#1C1917]/45 flex items-center justify-center">
                              <span className="px-3 py-1.5 rounded-md bg-white text-[#B91C1C] font-display text-xs font-bold tracking-wide">
                                Sold Out
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] mb-1.5">
                              <div className="flex items-center gap-2 min-w-0">
                                <VegIndicator isVeg={item.isVeg} />
                                <span className="truncate">{item.category}</span>
                              </div>
                              <span className="shrink-0 tabular-nums">
                                {item.prepTimeMins} min
                              </span>
                            </div>

                            <h3 className="font-display text-base font-bold text-[#1C1917] leading-snug">
                              {item.name}
                            </h3>
                            <p className="text-sm text-[#57534E] mt-1.5 line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          {/* Price & Add/Stepper Row */}
                          <div className="pt-3 border-t border-[#F5F2EC] flex items-center justify-between gap-3">
                            <span className="font-mono text-base font-bold text-[#1C1917] tabular-nums">
                              {formatINR(item.price)}
                            </span>

                            {soldOut ? (
                              <span className="text-xs font-semibold text-[#B91C1C]">
                                Unavailable
                              </span>
                            ) : qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(item.id, 1)}
                                className="h-9 px-4 rounded-lg border border-[#EA580C] text-[#EA580C] hover:bg-[#EA580C] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                              >
                                Add to Tray
                              </button>
                            ) : (
                              <div className="flex items-center border border-[#EA580C] rounded-lg overflow-hidden bg-[#FFF7ED]">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(item.id, -1)}
                                  aria-label={`Remove one ${item.name}`}
                                  className="w-9 h-9 flex items-center justify-center text-[#EA580C] hover:bg-[#FFEDD5] transition-colors cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-8 text-center font-mono text-xs font-bold tabular-nums text-[#9A3412]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(item.id, 1)}
                                  aria-label={`Add one more ${item.name}`}
                                  className="w-9 h-9 flex items-center justify-center text-[#EA580C] hover:bg-[#FFEDD5] transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* My Orders Live Tracker Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
                  Live Order Tracker
                </h1>
                <p className="text-sm text-[#57534E] mt-1">
                  Updates automatically in real time as the canteen kitchen
                  advances your order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('menu')}
                className="h-10 px-4 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Order More Food</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {myOrders.length === 0 ? (
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-12 text-center">
                <Clock className="w-8 h-8 text-[#A8A29E] mx-auto mb-3" />
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  No orders placed yet
                </h2>
                <p className="text-sm text-[#57534E] mt-1 max-w-sm mx-auto">
                  Place your first order from the canteen menu to see live
                  kitchen updates and your scannable QR E-Receipt here.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className="mt-6 h-10 px-5 rounded-lg bg-[#1C1917] text-white text-sm font-medium hover:bg-[#292524] transition-colors cursor-pointer"
                >
                  Explore Today&apos;s Menu
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {activeOrders.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-base font-bold text-[#1C1917]">
                      In-Progress Orders ({activeOrders.length})
                    </h2>
                    <div className="grid grid-cols-1 gap-5">
                      {activeOrders.map((order) => (
                        <article
                          key={order.id}
                          className="bg-white border border-[#E7E5E4] rounded-xl p-6 space-y-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#F5F2EC]">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                                <span className="font-mono font-bold text-sm text-[#1C1917]">
                                  {order.id}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Placed {formatTimeOnly(order.createdAt)}</span>
                                <span aria-hidden="true">·</span>
                                <span>Pickup: {order.pickupSlot}</span>
                              </div>
                              <p className="text-sm font-semibold text-[#EA580C] mt-1">
                                Current Stage: {order.status}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setActiveReceiptId(order.id)}
                                className="h-9 px-3.5 rounded-lg bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>QR E-Receipt</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenVerifyPage(order.id)}
                                className="h-9 px-3.5 rounded-lg border border-[#D6D3D1] bg-white hover:bg-[#F5F2EC] text-[#1C1917] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Verify Page</span>
                              </button>
                            </div>
                          </div>

                          <OrderStatusStepper status={order.status} />

                          <div className="pt-4 border-t border-[#F5F2EC] flex flex-wrap items-center justify-between gap-4 text-sm">
                            <p className="text-[#57534E]">
                              {order.items
                                .map((line) => `${line.quantity}× ${line.name}`)
                                .join(' · ')}
                            </p>
                            <span className="font-mono font-bold text-[#1C1917] tabular-nums">
                              {formatINR(order.totalAmount)} ({order.paymentMethod})
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {completedOrders.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <h2 className="font-display text-base font-bold text-[#1C1917]">
                      Completed Orders ({completedOrders.length})
                    </h2>
                    <div className="bg-white border border-[#E7E5E4] rounded-xl divide-y divide-[#E7E5E4]">
                      {completedOrders.map((order) => (
                        <div
                          key={order.id}
                          className="p-5 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                              <span className="font-mono font-semibold text-[#1C1917]">
                                {order.id}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatDateTime(order.createdAt)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#15803D] font-medium">
                                Completed
                              </span>
                            </div>
                            <p className="text-sm text-[#1C1917] mt-1">
                              {order.items
                                .map((line) => `${line.quantity}× ${line.name}`)
                                .join(', ')}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <span className="font-mono text-sm font-bold text-[#1C1917] tabular-nums">
                              {formatINR(order.totalAmount)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveReceiptId(order.id)}
                              className="h-9 px-3.5 rounded-lg border border-[#D6D3D1] bg-white hover:bg-[#F5F2EC] text-xs font-medium text-[#1C1917] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              View E-Receipt
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Student Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
                  Student Profile
                </h1>
                <p className="text-sm text-[#57534E] mt-1">
                  Your campus dining credentials and complete demo order ledger.
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="h-10 px-4 rounded-lg border border-[#D6D3D1] bg-white hover:border-[#DC2626] hover:text-[#DC2626] text-sm font-medium text-[#1C1917] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>

            {/* Identity & Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 bg-white border border-[#E7E5E4] rounded-xl p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4]">
                  <div>
                    <p className="text-xs font-medium text-[#EA580C]">
                      Student Account · Verified Campus Portal
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#1C1917] mt-1">
                      {session.fullName}
                    </h2>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] font-display font-bold text-lg flex items-center justify-center shrink-0">
                    {session.fullName.charAt(0).toUpperCase()}
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                  <div>
                    <dt className="text-xs text-[#78716C]">SIN Number</dt>
                    <dd className="font-mono font-semibold text-[#1C1917] mt-1">
                      {studentSin}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#78716C]">Date of Birth</dt>
                    <dd className="font-medium text-[#1C1917] mt-1">
                      {formatDOB(session.dob)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#78716C]">Portal Role</dt>
                    <dd className="font-medium text-[#1C1917] mt-1">
                      Student Diner
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#78716C]">Session Active Since</dt>
                    <dd className="font-mono text-xs text-[#1C1917] mt-1 tabular-nums">
                      {formatDateTime(session.loggedInAt)}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="lg:col-span-5 bg-white border border-[#E7E5E4] rounded-xl p-6 sm:p-7 flex flex-col justify-between">
                <h2 className="font-display text-base font-bold text-[#1C1917]">
                  Dining Activity
                </h2>
                <div className="grid grid-cols-2 gap-6 my-6">
                  <div>
                    <p className="text-xs text-[#78716C]">Total Demo Orders</p>
                    <p className="font-mono text-3xl font-bold text-[#1C1917] tabular-nums mt-1">
                      {myOrders.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#78716C]">Total Demo Spend</p>
                    <p className="font-mono text-3xl font-bold text-[#EA580C] tabular-nums mt-1">
                      {formatINR(totalSpent)}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#57534E] pt-4 border-t border-[#F5F2EC]">
                  Active orders in kitchen:{' '}
                  <strong className="font-mono text-[#1C1917] tabular-nums">
                    {activeOrders.length}
                  </strong>
                </p>
              </section>
            </div>

            {/* Full Order History */}
            <section className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1C1917]">
                Order History &amp; Receipts
              </h2>

              {myOrders.length === 0 ? (
                <div className="bg-white border border-[#E7E5E4] rounded-xl p-10 text-center">
                  <p className="text-sm text-[#57534E]">
                    You haven&apos;t placed any canteen orders with SIN{' '}
                    <span className="font-mono font-semibold text-[#1C1917]">
                      {studentSin}
                    </span>{' '}
                    yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('menu')}
                    className="mt-4 h-10 px-4 rounded-lg bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors cursor-pointer"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-[#FAF9F6] border-b border-[#E7E5E4] text-left text-xs text-[#78716C]">
                          <th className="py-3 px-5 font-medium">Order ID</th>
                          <th className="py-3 px-4 font-medium">Date &amp; Time</th>
                          <th className="py-3 px-4 font-medium">Items</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium text-right">Total</th>
                          <th className="py-3 px-5 font-medium text-right">Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E7E5E4]">
                        {myOrders.map((order) => (
                          <tr key={order.id} className="hover:bg-[#FAF9F6]/60">
                            <td className="py-3.5 px-5 font-mono font-semibold text-[#1C1917] whitespace-nowrap">
                              {order.id}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-[#57534E] whitespace-nowrap tabular-nums">
                              {formatDateTime(order.createdAt)}
                            </td>
                            <td className="py-3.5 px-4 text-[#1C1917] max-w-xs truncate">
                              {order.items
                                .map((l) => `${l.quantity}× ${l.name}`)
                                .join(', ')}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`text-xs font-semibold ${
                                  order.status === 'Completed'
                                    ? 'text-[#15803D]'
                                    : order.status === 'Placed for Collection'
                                      ? 'text-[#047857]'
                                      : 'text-[#EA580C]'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#1C1917] tabular-nums whitespace-nowrap">
                              {formatINR(order.totalAmount)}
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setActiveReceiptId(order.id)}
                                className="h-8 px-3 rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F5F2EC] text-xs font-medium text-[#1C1917] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <QrCode className="w-3.5 h-3.5 text-[#EA580C]" />
                                <span>Re-open E-Receipt</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        pickupSlot={pickupSlot}
        onPickupSlotChange={setPickupSlot}
        cookingInstructions={cookingInstructions}
        onCookingInstructionsChange={setCookingInstructions}
        onUpdateQuantity={handleUpdateQty}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Demo Payment Checkout Modal */}
      <DemoCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false);
          setIsCartOpen(true);
        }}
        items={cartItems}
        pickupSlot={pickupSlot}
        cookingInstructions={cookingInstructions}
        studentName={session.fullName}
        studentSin={studentSin}
        onConfirmPayment={handleConfirmDemoPayment}
      />

      {/* Scannable QR E-Receipt Modal */}
      <EReceiptModal
        order={activeReceiptOrder}
        onClose={() => setActiveReceiptId(null)}
        onOpenVerifyPage={(orderId) => {
          setActiveReceiptId(null);
          onOpenVerifyPage(orderId);
        }}
      />
    </div>
  );
}
