import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Plus,
  QrCode,
  Search,
  X,
} from 'lucide-react';
import { canteenService } from '../services/canteenService';
import {
  MENU_CATEGORIES,
  ORDER_STATUS_FLOW,
  type MenuCategory,
  type MenuItem,
  type Order,
  type OrderStatus,
  type StaffState,
  type UserSession,
} from '../types/canteen';
import {
  formatDateTime,
  formatDOB,
  formatINR,
  formatTimeOnly,
  getNextStageActionLabel,
} from '../utils/formatters';
import { FoodImage } from './FoodImage';
import { VegIndicator } from './VegIndicator';

type AdminTab = 'board' | 'menu' | 'profile';

interface AdminPortalProps {
  session: UserSession;
  menu: MenuItem[];
  orders: Order[];
  staffState: StaffState;
  onLogout: () => void;
  onOpenVerifyPage: (orderId: string) => void;
  onNotify: (message: string) => void;
}

export function AdminPortal({
  session,
  menu,
  orders,
  staffState,
  onLogout,
  onOpenVerifyPage,
  onNotify,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('board');

  // Verify Order Lookup State
  const [lookupInput, setLookupInput] = useState('');
  const [verifiedOrderId, setVerifiedOrderId] = useState<string | null>(null);
  const [lookupNotFound, setLookupNotFound] = useState(false);

  // Mobile/Tablet Stage Filter on Kitchen Board
  const [stageFilter, setStageFilter] = useState<'All' | OrderStatus>('All');

  // Menu Management State
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<'All' | MenuCategory>('All');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Dish Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<MenuCategory>('Snacks & Rolls');
  const [newPrice, setNewPrice] = useState('');
  const [newIsVeg, setNewIsVeg] = useState(true);
  const [newPrepTime, setNewPrepTime] = useState('8');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [addFormError, setAddFormError] = useState<string | null>(null);

  // Live Stats
  const stats = useMemo(() => {
    const activeInKitchen = orders.filter((o) => o.status !== 'Completed').length;
    const readyForPickup = orders.filter(
      (o) => o.status === 'Placed for Collection'
    ).length;
    const completedCount = orders.filter((o) => o.status === 'Completed').length;
    const demoRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      totalHandled: orders.length,
      activeInKitchen,
      readyForPickup,
      completedCount,
      demoRevenue,
    };
  }, [orders]);

  // Orders grouped by status
  const ordersByStatus = useMemo(() => {
    const grouped: Record<OrderStatus, Order[]> = {
      'Order Placed': [],
      'Under Process': [],
      Prepared: [],
      'Placed for Collection': [],
      Completed: [],
    };
    for (const order of orders) {
      if (grouped[order.status]) {
        grouped[order.status].push(order);
      }
    }
    return grouped;
  }, [orders]);

  const verifiedOrder = useMemo(
    () => orders.find((o) => o.id === verifiedOrderId) || null,
    [orders, verifiedOrderId]
  );

  // Filtered Menu for Menu Manager
  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menu.filter((item) => {
      if (menuCategoryFilter !== 'All' && item.category !== menuCategoryFilter) {
        return false;
      }
      if (q && !item.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [menu, menuSearch, menuCategoryFilter]);

  const handleAdvanceOrder = (order: Order) => {
    const updated = canteenService.advanceOrderStatus(order.id);
    if (updated) {
      onNotify(`${updated.id} moved to "${updated.status}".`);
    }
  };

  const handleLookupSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setVerifiedOrderId(null);
      setLookupNotFound(false);
      return;
    }
    const found = canteenService.getOrderById(cleaned);
    if (found) {
      setVerifiedOrderId(found.id);
      setLookupNotFound(false);
    } else {
      setVerifiedOrderId(null);
      setLookupNotFound(true);
    }
  };

  const handleToggleStock = (item: MenuItem) => {
    canteenService.toggleMenuItemStock(item.id);
    onNotify(
      `${item.name} marked ${item.inStock ? 'Sold Out' : 'In Stock'}.`
    );
  };

  const handleSavePrice = (item: MenuItem) => {
    const draft = priceDrafts[item.id];
    if (draft === undefined) return;
    const numeric = Math.round(Number(draft));
    if (!Number.isFinite(numeric) || numeric < 1) {
      onNotify('Please enter a valid price in ₹.');
      return;
    }
    canteenService.updateMenuItemPrice(item.id, numeric);
    setPriceDrafts((prev) => {
      const copy = { ...prev };
      delete copy[item.id];
      return copy;
    });
    onNotify(`Updated ${item.name} price to ${formatINR(numeric)}.`);
  };

  const handleAddMenuItem = (event: FormEvent) => {
    event.preventDefault();
    setAddFormError(null);

    if (!newName.trim()) {
      setAddFormError('Please enter a dish name.');
      return;
    }
    const parsedPrice = Number(newPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setAddFormError('Please enter a valid price in ₹.');
      return;
    }

    const created = canteenService.addMenuItem({
      name: newName,
      category: newCategory,
      price: parsedPrice,
      isVeg: newIsVeg,
      description: newDescription,
      imageUrl: newImageUrl,
      prepTimeMins: Number(newPrepTime) || 8,
    });

    setNewName('');
    setNewPrice('');
    setNewDescription('');
    setNewImageUrl('');
    setNewPrepTime('8');
    setNewIsVeg(true);
    setIsAddModalOpen(false);
    onNotify(`Added "${created.name}" (${formatINR(created.price)}) to menu.`);
  };

  const handleToggleDuty = () => {
    const next = canteenService.toggleStaffDuty();
    onNotify(
      `Shift status updated to ${next.onDuty ? 'On Duty' : 'Off Duty'}.`
    );
  };

  const visibleStages =
    stageFilter === 'All' ? ORDER_STATUS_FLOW : [stageFilter];

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E7E5E4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className="font-display text-xl font-extrabold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Canteen<span className="text-[#EA580C]">X</span>
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Admin Portal Navigation"
            className="flex items-center gap-6 sm:gap-8 text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('board')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'board'
                  ? 'border-[#EA580C] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Kitchen Board ({stats.activeInKitchen})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'menu'
                  ? 'border-[#EA580C] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Menu Manager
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
              Staff Profile
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="h-10 px-4 rounded-lg border border-[#D6D3D1] bg-white hover:border-[#DC2626] hover:text-[#DC2626] text-sm font-medium text-[#1C1917] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        {/* KITCHEN ORDER BOARD TAB */}
        {activeTab === 'board' && (
          <div className="space-y-7">
            {/* Heading & Shift Context */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#78716C]">
                  Kitchen Operations · {session.fullName} ·{' '}
                  <span
                    className={
                      staffState.onDuty
                        ? 'text-[#15803D] font-semibold'
                        : 'text-[#B91C1C] font-semibold'
                    }
                  >
                    {staffState.onDuty ? 'On Duty' : 'Off Duty'}
                  </span>
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
                  Real-Time Kitchen Order Board
                </h1>
              </div>

              {/* Stage Filter Controls */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(['All', ...ORDER_STATUS_FLOW] as const).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setStageFilter(stage)}
                    className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      stageFilter === stage
                        ? 'bg-[#1C1917] text-white'
                        : 'bg-white border border-[#E7E5E4] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>

            {/* 4-Column Live Daily KPI Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-5">
                <p className="text-xs text-[#78716C]">Active in Kitchen</p>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#EA580C] tabular-nums mt-1">
                  {stats.activeInKitchen}
                </p>
              </div>
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-5">
                <p className="text-xs text-[#78716C]">Placed for Collection</p>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#15803D] tabular-nums mt-1">
                  {stats.readyForPickup}
                </p>
              </div>
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-5">
                <p className="text-xs text-[#78716C]">Total Orders Handled</p>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#1C1917] tabular-nums mt-1">
                  {stats.totalHandled}
                </p>
              </div>
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-5">
                <p className="text-xs text-[#78716C]">Daily Demo Revenue</p>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#1C1917] tabular-nums mt-1">
                  {formatINR(stats.demoRevenue)}
                </p>
              </div>
            </section>

            {/* Verify Order ID / Scan Lookup Box */}
            <section className="bg-white border border-[#E7E5E4] rounded-xl p-5 sm:p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#1C1917] flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-[#EA580C]" />
                    <span>Verify Order ID / Counter Scan Lookup</span>
                  </h2>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    Enter a student&apos;s Order ID from their QR E-Receipt to
                    verify demo payment and hand over the tray.
                  </p>
                </div>

                <form
                  onSubmit={handleLookupSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
                >
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={lookupInput}
                      onChange={(e) => {
                        setLookupInput(e.target.value.toUpperCase());
                        setLookupNotFound(false);
                      }}
                      placeholder="e.g., CCC-260415"
                      aria-label="Verify Order ID"
                      className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#D6D3D1] bg-[#FAF9F6] focus:bg-white text-sm font-mono uppercase placeholder:normal-case placeholder:font-sans text-[#1C1917] focus:border-[#EA580C] transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Verify Order
                  </button>
                </form>
              </div>

              {/* Quick Lookup Hints for Ready Orders */}
              {ordersByStatus['Placed for Collection'].length > 0 && !verifiedOrder && (
                <div className="mt-3 pt-3 border-t border-[#F5F2EC] flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                  <span>Ready at counter:</span>
                  {ordersByStatus['Placed for Collection'].map((ready) => (
                    <button
                      key={ready.id}
                      type="button"
                      onClick={() => {
                        setLookupInput(ready.id);
                        setVerifiedOrderId(ready.id);
                        setLookupNotFound(false);
                      }}
                      className="font-mono font-semibold text-[#15803D] hover:underline cursor-pointer"
                    >
                      {ready.id} ({ready.studentName})
                    </button>
                  ))}
                </div>
              )}

              {lookupNotFound && (
                <p className="mt-4 text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-2.5">
                  No order found with ID{' '}
                  <span className="font-mono font-semibold">{lookupInput}</span>.
                  Check the student&apos;s E-Receipt and try again.
                </p>
              )}

              {verifiedOrder && (
                <div className="mt-4 pt-4 border-t border-[#E7E5E4] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl p-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>DEMO PAYMENT VERIFIED</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{verifiedOrder.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>Stage: {verifiedOrder.status}</span>
                    </div>
                    <p className="text-sm font-bold text-[#1C1917]">
                      {verifiedOrder.studentName} ({verifiedOrder.studentSin}) —{' '}
                      <span className="font-mono tabular-nums">
                        {formatINR(verifiedOrder.totalAmount)}
                      </span>
                    </p>
                    <p className="text-xs text-[#57534E]">
                      {verifiedOrder.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(' · ')}
                      {verifiedOrder.cookingInstructions
                        ? ` — Note: ${verifiedOrder.cookingInstructions}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenVerifyPage(verifiedOrder.id)}
                      className="h-9 px-3.5 rounded-lg border border-[#BBF7D0] bg-white hover:bg-[#FAF9F6] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Full Receipt</span>
                    </button>

                    {verifiedOrder.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          canteenService.setOrderStatus(
                            verifiedOrder.id,
                            'Completed'
                          );
                          onNotify(
                            `${verifiedOrder.id} verified and marked Completed.`
                          );
                        }}
                        className="h-9 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Hand Over &amp; Complete</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setVerifiedOrderId(null);
                        setLookupInput('');
                      }}
                      aria-label="Clear lookup result"
                      className="h-9 w-9 rounded-lg border border-[#BBF7D0] bg-white text-[#57534E] hover:text-[#1C1917] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* 5-Column Kanban Workflow Board */}
            <section aria-label="Kitchen Order Workflow Columns">
              <div
                className={`kanban-scroll pb-3 ${
                  stageFilter === 'All'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4'
                    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                }`}
              >
                {visibleStages.map((stage) => {
                  const stageOrders = ordersByStatus[stage];
                  return (
                    <div
                      key={stage}
                      className="bg-[#F5F2EC] border border-[#E7E5E4] rounded-xl p-3.5 flex flex-col min-h-[340px]"
                    >
                      {/* Column Header */}
                      <div className="flex items-center justify-between gap-2 px-1 pb-3 mb-3 border-b border-[#E7E5E4]">
                        <h3 className="font-display text-sm font-bold text-[#1C1917] truncate">
                          {stage}
                        </h3>
                        <span className="font-mono text-xs font-semibold text-[#57534E] tabular-nums shrink-0">
                          {stageOrders.length}
                        </span>
                      </div>

                      {/* Order Cards */}
                      {stageOrders.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-center px-4 py-8">
                          <p className="text-xs text-[#78716C]">
                            No orders in {stage.toLowerCase()}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {stageOrders.map((order) => {
                            const nextActionLabel = getNextStageActionLabel(
                              order.status
                            );
                            return (
                              <article
                                key={order.id}
                                className="bg-white border border-[#E7E5E4] rounded-lg p-4 space-y-3"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <span className="font-mono text-xs font-bold text-[#1C1917]">
                                      {order.id}
                                    </span>
                                    <p className="text-sm font-semibold text-[#1C1917] mt-0.5 leading-snug">
                                      {order.studentName}
                                    </p>
                                    <p className="font-mono text-[11px] text-[#78716C]">
                                      {order.studentSin} · {order.pickupSlot}
                                    </p>
                                  </div>
                                  <span className="font-mono text-[11px] text-[#78716C] tabular-nums shrink-0">
                                    {formatTimeOnly(order.createdAt)}
                                  </span>
                                </div>

                                {/* Items */}
                                <ul className="space-y-1.5 pt-2.5 border-t border-[#F5F2EC] text-xs">
                                  {order.items.map((line) => (
                                    <li
                                      key={line.itemId}
                                      className="flex items-center justify-between gap-2"
                                    >
                                      <span className="flex items-center gap-1.5 min-w-0 text-[#1C1917]">
                                        <VegIndicator isVeg={line.isVeg} />
                                        <span className="truncate">
                                          {line.name}
                                        </span>
                                      </span>
                                      <span className="font-mono font-semibold text-[#57534E] shrink-0">
                                        ×{line.quantity}
                                      </span>
                                    </li>
                                  ))}
                                </ul>

                                {order.cookingInstructions && (
                                  <p className="text-[11px] text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-md px-2.5 py-1.5 leading-snug">
                                    Note: {order.cookingInstructions}
                                  </p>
                                )}

                                {/* Footer Total & Next Action */}
                                <div className="pt-2.5 border-t border-[#F5F2EC] flex items-center justify-between gap-2">
                                  <span className="font-mono text-xs font-bold text-[#1C1917] tabular-nums">
                                    {formatINR(order.totalAmount)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onOpenVerifyPage(order.id)}
                                    className="text-[11px] font-medium text-[#57534E] hover:text-[#EA580C] underline underline-offset-2 cursor-pointer"
                                  >
                                    Receipt
                                  </button>
                                </div>

                                {nextActionLabel && (
                                  <button
                                    type="button"
                                    onClick={() => handleAdvanceOrder(order)}
                                    className={`w-full h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                      order.status === 'Placed for Collection'
                                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                                        : 'bg-[#EA580C] hover:bg-[#C2410C] text-white'
                                    }`}
                                  >
                                    <span>{nextActionLabel}</span>
                                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                  </button>
                                )}
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* MENU MANAGEMENT TAB */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
                  Menu &amp; Stock Management
                </h1>
                <p className="text-sm text-[#57534E] mt-1">
                  Toggle dish availability, adjust ₹ prices, or add new items.
                  Changes sync immediately to all student views.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="h-10 px-4 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Food Item</span>
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Filter menu items..."
                  aria-label="Filter menu items"
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-[#D6D3D1] bg-white text-sm text-[#1C1917] focus:border-[#EA580C] transition-colors"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(['All', ...MENU_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMenuCategoryFilter(cat)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      menuCategoryFilter === cat
                        ? 'bg-[#1C1917] text-white'
                        : 'bg-white border border-[#E7E5E4] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* High-Density Menu Inventory Table */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-[#E7E5E4] text-left text-xs text-[#78716C]">
                      <th className="py-3.5 px-5 font-medium">Dish</th>
                      <th className="py-3.5 px-4 font-medium">Category</th>
                      <th className="py-3.5 px-4 font-medium">Price (₹)</th>
                      <th className="py-3.5 px-4 font-medium">Availability</th>
                      <th className="py-3.5 px-5 font-medium text-right">
                        Stock Toggle
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E5E4]">
                    {filteredMenu.map((item) => {
                      const draftValue =
                        priceDrafts[item.id] !== undefined
                          ? priceDrafts[item.id]
                          : String(item.price);
                      const isPriceDirty =
                        priceDrafts[item.id] !== undefined &&
                        Number(priceDrafts[item.id]) !== item.price;

                      return (
                        <tr key={item.id} className="hover:bg-[#FAF9F6]/60">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-10 rounded-md overflow-hidden border border-[#E7E5E4] shrink-0 bg-[#F5F2EC]">
                                <FoodImage
                                  src={item.imageUrl}
                                  alt={item.name}
                                  objectPosition={item.imagePosition || '50% 50%'}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <VegIndicator isVeg={item.isVeg} />
                                  <span className="font-semibold text-[#1C1917] truncate">
                                    {item.name}
                                  </span>
                                </div>
                                <p className="text-xs text-[#78716C] truncate max-w-xs mt-0.5">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#57534E] whitespace-nowrap">
                            {item.category}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="relative w-24">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#78716C]">
                                  ₹
                                </span>
                                <input
                                  type="number"
                                  min={1}
                                  step={1}
                                  aria-label={`Edit price for ${item.name}`}
                                  value={draftValue}
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({
                                      ...prev,
                                      [item.id]: e.target.value,
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleSavePrice(item);
                                    }
                                  }}
                                  className="w-full h-9 pl-6 pr-2 rounded-md border border-[#D6D3D1] bg-white font-mono text-sm tabular-nums text-[#1C1917] focus:border-[#EA580C]"
                                />
                              </div>
                              {isPriceDirty && (
                                <button
                                  type="button"
                                  onClick={() => handleSavePrice(item)}
                                  className="h-9 px-3 rounded-md bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                                >
                                  Save
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`text-xs font-semibold ${
                                item.inStock
                                  ? 'text-[#15803D]'
                                  : 'text-[#B91C1C]'
                              }`}
                            >
                              {item.inStock ? 'In Stock' : 'Sold Out'}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStock(item)}
                              className={`h-9 px-3.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                item.inStock
                                  ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]'
                                  : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                              }`}
                            >
                              {item.inStock ? 'Mark Sold Out' : 'Restock Item'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ADMIN PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="space-y-8 max-w-4xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
                  Admin &amp; Staff Profile
                </h1>
                <p className="text-sm text-[#57534E] mt-1">
                  Manage your duty shift status and monitor live daily canteen
                  figures.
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

            {/* Staff Identity & Duty Toggle Card */}
            <section className="bg-white border border-[#E7E5E4] rounded-xl p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4]">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#1C1917] text-[#FAF9F6] font-display font-bold text-xl flex items-center justify-center shrink-0">
                    {session.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#EA580C]">
                      {staffState.roleTitle}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#1C1917] mt-0.5">
                      {session.fullName}
                    </h2>
                  </div>
                </div>

                {/* Shift Status Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={staffState.onDuty}
                  onClick={handleToggleDuty}
                  className={`h-11 px-4 rounded-lg border text-sm font-semibold inline-flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                    staffState.onDuty
                      ? 'bg-[#F0FDF4] border-[#16A34A] text-[#15803D]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  }`}
                >
                  <span>Shift: {staffState.onDuty ? 'On Duty' : 'Off Duty'}</span>
                  <span
                    className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 ${
                      staffState.onDuty ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        staffState.onDuty ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                <div>
                  <dt className="text-xs text-[#78716C]">Staff Role</dt>
                  <dd className="font-semibold text-[#1C1917] mt-1">
                    {staffState.roleTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">Date of Birth</dt>
                  <dd className="font-medium text-[#1C1917] mt-1">
                    {formatDOB(session.dob)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">Logged In Since</dt>
                  <dd className="font-mono text-xs text-[#1C1917] mt-1 tabular-nums">
                    {formatDateTime(session.loggedInAt)}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Live Daily Summary Stats */}
            <section className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1C1917]">
                Live Daily Canteen Summary
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white border border-[#E7E5E4] rounded-xl p-6">
                  <p className="text-xs text-[#78716C]">Total Orders Handled</p>
                  <p className="font-mono text-3xl font-bold text-[#1C1917] tabular-nums mt-2">
                    {stats.totalHandled}
                  </p>
                  <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                    {stats.completedCount} completed today
                  </p>
                </div>

                <div className="bg-white border border-[#E7E5E4] rounded-xl p-6">
                  <p className="text-xs text-[#78716C]">Demo Revenue (₹)</p>
                  <p className="font-mono text-3xl font-bold text-[#15803D] tabular-nums mt-2">
                    {formatINR(stats.demoRevenue)}
                  </p>
                  <p className="text-xs text-[#57534E] mt-1">
                    Demo UPI &amp; Campus Wallet combined
                  </p>
                </div>

                <div className="bg-white border border-[#E7E5E4] rounded-xl p-6">
                  <p className="text-xs text-[#78716C]">
                    Active Orders in Kitchen
                  </p>
                  <p className="font-mono text-3xl font-bold text-[#EA580C] tabular-nums mt-2">
                    {stats.activeInKitchen}
                  </p>
                  <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                    {stats.readyForPickup} awaiting student pickup
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Add New Dish Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add New Menu Item"
        >
          <div
            className="fixed inset-0 bg-[#1C1917]/50 backdrop-blur-[2px]"
            onClick={() => setIsAddModalOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-lg bg-white border border-[#E7E5E4] rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E7E5E4] flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-[#1C1917]">
                Add New Menu Item
              </h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close add menu item modal"
                className="w-9 h-9 rounded-lg border border-[#E7E5E4] flex items-center justify-center text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleAddMenuItem}
              className="px-6 py-5 space-y-4 max-h-[78vh] overflow-y-auto"
              noValidate
            >
              <div>
                <label
                  htmlFor="new-dish-name"
                  className="block text-sm font-medium text-[#1C1917] mb-1"
                >
                  Dish Name
                </label>
                <input
                  id="new-dish-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Paneer Tikka Sandwich"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D6D3D1] text-sm text-[#1C1917] focus:border-[#EA580C]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-dish-category"
                    className="block text-sm font-medium text-[#1C1917] mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="new-dish-category"
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as MenuCategory)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D6D3D1] bg-white text-sm text-[#1C1917] focus:border-[#EA580C]"
                  >
                    {MENU_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="new-dish-price"
                    className="block text-sm font-medium text-[#1C1917] mb-1"
                  >
                    Price (₹)
                  </label>
                  <input
                    id="new-dish-price"
                    type="number"
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="65"
                    className="w-full h-10 px-3 rounded-lg border border-[#D6D3D1] font-mono text-sm text-[#1C1917] focus:border-[#EA580C]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-sm font-medium text-[#1C1917] mb-1">
                    Dietary Type
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNewIsVeg(true)}
                      className={`h-10 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        newIsVeg
                          ? 'bg-[#F0FDF4] border-[#16A34A] text-[#15803D]'
                          : 'bg-white border-[#D6D3D1] text-[#57534E]'
                      }`}
                    >
                      <VegIndicator isVeg={true} />
                      <span>Veg</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewIsVeg(false)}
                      className={`h-10 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        !newIsVeg
                          ? 'bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]'
                          : 'bg-white border-[#D6D3D1] text-[#57534E]'
                      }`}
                    >
                      <VegIndicator isVeg={false} />
                      <span>Non-Veg</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="new-dish-prep"
                    className="block text-sm font-medium text-[#1C1917] mb-1"
                  >
                    Prep Time (mins)
                  </label>
                  <input
                    id="new-dish-prep"
                    type="number"
                    min={2}
                    max={45}
                    value={newPrepTime}
                    onChange={(e) => setNewPrepTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#D6D3D1] font-mono text-sm text-[#1C1917] focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-dish-desc"
                  className="block text-sm font-medium text-[#1C1917] mb-1"
                >
                  Short Description
                </label>
                <textarea
                  id="new-dish-desc"
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe ingredients and serving style..."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D6D3D1] text-sm text-[#1C1917] focus:border-[#EA580C] resize-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-dish-img"
                  className="block text-sm font-medium text-[#1C1917] mb-1"
                >
                  Image URL (Optional — uses studio dish photo if blank)
                </label>
                <input
                  id="new-dish-img"
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D6D3D1] text-sm text-[#1C1917] focus:border-[#EA580C]"
                />
              </div>

              {addFormError && (
                <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                  {addFormError}
                </p>
              )}

              <div className="pt-3 border-t border-[#E7E5E4] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-[#D6D3D1] bg-white text-sm font-medium text-[#1C1917] hover:bg-[#F5F2EC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
                >
                  Add to Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
