# Campus Courtyard Canteen — Dual-Portal College Dining App

A modern, warm-editorial Indian college canteen web application featuring a **Student Ordering Portal** and an **Admin / Kitchen Operations Console**, synchronized live across browser tabs and backed by a clean, swappable data service layer ready for future Firebase or Supabase migration.

## User Review & Critical Decisions

> [!IMPORTANT]
> Because we proceeded directly to planning, the following recommended defaults are incorporated below. Please confirm or suggest changes before implementation begins:

- **Brand Identity (Recommended Default)**: **Campus Courtyard Canteen** — a realistic college campus dining identity inspired by warm indie cafés and modern Indian ordering apps.
- **Initial Demo Data (Recommended Default)**: Pre-load **4 realistic sample student orders** distributed across kitchen stages (*Order Placed*, *Under Process*, *Prepared*, *Placed for Collection*) alongside all **17 authentic Indian canteen menu items**, so the Admin Kitchen Board, live order verification lookup, and QR receipt flow can be tested immediately on first load.
- **Food Photography Reliability (Recommended Default)**: Generate **6 high-resolution, studio-lit Indian canteen food photographs** locally (hero spread + category-signature dishes across Breakfast, Maggi & Snacks, Rolls & Momos, Meals & Thali, and Chai & Cold Beverages) paired with dish-specific resilient fallbacks—guaranteeing crisp, authentic photography that never breaks in sandboxed or offline environments, while still supporting custom image URLs when staff add new dishes.
- **Admin Kitchen Board Layout (Recommended Default)**: A **5-column live Kanban workflow board** (*Order Placed → Under Process → Prepared → Placed for Collection → Completed*) with one-click stage advancement and an integrated **Verify Order ID / Scan** lookup drawer.

---

## 1. Overview & Core Concept

- **What It Does**: Eliminates canteen counter queues by letting college students browse an authentic 17-item Indian canteen menu in Rupees (`₹`), customize cooking instructions and break-time pickup slots, complete a prototype demo checkout (Demo UPI / Campus Wallet), track preparation live, and present a scannable QR digital E-Receipt at the counter. Simultaneously, kitchen staff manage live incoming orders across five preparation stages, verify student receipts by Order ID, and update stock availability or prices in real time.
- **Target Audience / Personas**:
  - **College Students**: Quick ordering between lectures, Veg-only dietary filtering, break-slot scheduling, live status tracking, and instant QR receipt retrieval.
  - **Canteen Managers & Kitchen Staff**: High-speed order progression during lunch rush, instant receipt verification at the pickup counter, live Sold Out toggles, and daily revenue visibility.
- **Key Value**: Full two-sided campus dining simulation with real-time cross-tab synchronization (`window.storage` events) and a cleanly decoupled service layer (`canteenService`) designed to swap seamlessly from `localStorage` to a hosted backend later without rewriting UI components.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Role-Switched Authentication & Session Persistence**:
   - Split-screen login view featuring warm campus café photography on the left and a clean sign-in card on the right.
   - Top segmented role switcher between **Student Login** (Full Name, Date of Birth picker, SIN Number e.g. `SIN2026042`) and **Admin / Staff Login** (Full Name, Date of Birth picker).
   - Validated credentials persist immediately in `localStorage`; page reloads restore the exact session and role until the user clicks **Logout**.
2. **Student Discovery, Cart & Demo Checkout**:
   - Single-row sticky top bar (`Campus Courtyard` wordmark — concise nav links: `Menu`, `My Orders`, `Profile` — single primary Cart action button showing live item count and `₹` subtotal).
   - Focused hero spotlight leading directly into the filterable menu workspace: live search input, category tabs (`All`, `Breakfast`, `Snacks & Rolls`, `Meals & Combos`, `Beverages`), and an interactive **Veg Only** toggle.
   - Uniform 3-column desktop menu cards displaying dish photography, authentic Indian Veg/Non-Veg square mark, dish title, concise description, `₹` price in tabular numerals, and inline `Add` / `- qty +` steppers (automatically disabled with a clean `Sold Out` state when toggled off by staff).
   - Slide-over **Cart Drawer** with quantity adjustments, cooking instructions field, pickup slot selector (`ASAP`, `11:00 AM Break`, `1:15 PM Lunch`, `4:00 PM`), and checkout trigger opening the **Demo Payment Modal** (Demo UPI / Campus Wallet selector + one-click **Confirm Demo Payment**, clearly marked as a prototype simulation).
3. **Live Order Tracker, Scannable QR E-Receipt & Verification Route**:
   - Completing checkout immediately generates a structured Order ID (e.g., `CCC-260418`) and opens the **Digital E-Receipt** containing a real scannable QR code encoding `#/verify-receipt/<ORDER_ID>`.
   - Clicking **Preview / Scan Receipt Page** (or opening `#/verify-receipt/<ORDER_ID>` directly / scanning on a phone) loads a dedicated, official-looking **Payment Successful & Order Verification Page** displaying a green verified badge, `"DEMO PAYMENT SUCCESSFUL"`, Order ID, Student Name, SIN Number, Date/Time, pickup slot, itemized `₹` ledger, total paid, and live-updating kitchen progress stepper.
   - The **Student Profile** view shows Student Name, DOB, SIN Number, role label, total demo orders placed, and complete order history with one-click buttons to re-open any past E-Receipt or Verification Page.
4. **Admin / Kitchen Console & Cross-Tab Live Sync**:
   - Clean operations layout with top navigation (`Kitchen Board`, `Menu Manager`, `Staff Profile`, and `Logout`).
   - **Kitchen Order Board**: Top **Verify Order ID / Scan** lookup input + 5-stage live Kanban columns (*Order Placed → Under Process → Prepared → Placed for Collection → Completed*). Every order card displays Student Name, SIN, pickup time, cooking instructions, items, and a one-click stage advance button (`Start Preparing`, `Mark Prepared`, `Ready for Pickup`, `Complete Order`). Advancing a stage instantly updates the Student tab's live tracker and QR verification page via browser `storage` events.
   - **Menu Management Tab**: High-density scannable menu inventory allowing staff to toggle `In Stock` / `Sold Out`, inline-edit `₹` prices with immediate save confirmation, and add a new menu item (with category, Veg/Non-Veg selection, price, description, and image URL with live preview fallback).
   - **Admin Profile Page**: Displays Staff Name, DOB, Staff Role (`Canteen Manager / Kitchen Admin`), interactive shift toggle (`On Duty` / `Off Duty`), and live daily summary metrics (`Total Orders Handled`, `Demo Revenue ₹`, `Active Orders in Kitchen`).

### Visual Identity & Theme

- **Aesthetic Direction**: Warm, tactile campus café meets crisp modern ordering utility (inspired by Zomato/Swiggy clarity and independent specialty coffee roasters). Editorial restraint with zero pill-badge clutter, zero nested card-in-card boxes, and zero fake telemetry widgets.
- **Color Palette & Mood (60-30-10 Discipline)**:
  - `--background`: `#FAF9F6` (60% warm off-white editorial paper canvas)
  - `--surface`: `#FFFFFF` (30% crisp white cards & drawers with subtle `1px` `#E7E5E4` hairline borders)
  - `--foreground`: `#1C1917` (deep warm charcoal primary ink) and `#57534E` (muted stone secondary ink)
  - `--primary` / `--accent`: `#D97706` (warm amber) and `#EA580C` (terracotta orange) concentrated strictly on primary CTAs, active tabs, and cart action points (10% accent budget)
  - Semantic status tokens (always paired with explicit text labels/icons): Emerald `#16A34A` (Verified / Ready / Veg), Amber `#D97706` (Preparing), Terracotta `#EA580C` (New Order), Crimson `#DC2626` (Sold Out / Non-Veg).
- **Typography & Hierarchy**:
  - *Display & UI Headings*: `Plus Jakarta Sans` (SemiBold 600 / Bold 700, `text-wrap: balance`)
  - *Body & Descriptions*: `DM Sans` (Regular 400 / Medium 500, comfortable 15px–16px readability)
  - *Prices, Order IDs & Timestamps*: `JetBrains Mono` with strict `tabular-nums` alignment for all `₹` amounts and metrics.
- **Component Styling & Motion**:
  - Flat single-elevation surfaces with crisp `1px` borders (`#E7E5E4`), generous whitespace separation, and single-line controls (`whitespace-nowrap shrink-0`).
  - Smooth compositor-only transitions (`≤ 200ms` hover lifts, slide-over drawer springs, and non-blocking confirmation toasts) respecting `prefers-reduced-motion`.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Swappable Service Layer Pattern (`canteenService`)**
  - *Chosen Approach*: Encapsulate all authentication sessions, menu reads/writes, order creation, stage updates, staff shift state, and cross-tab subscriptions inside a single dedicated service module exposing clean, promise-compatible methods.
  - *Why*: Keeps React views completely decoupled from `localStorage` keys and JSON serialization. Moving to Firebase Firestore or Supabase later only requires replacing the implementation inside that single service module.
  - *Alternatives Considered*: Scattering `localStorage.getItem`/`setItem` calls directly inside React components (rejected because it creates brittle state sync bugs and makes backend migration costly).

- **Decision 2: Hash-Based Receipt Verification Route (`#/verify-receipt/<ORDER_ID>`)**
  - *Chosen Approach*: Listen to `window.location.hash` at the root application shell so `#/verify-receipt/<ORDER_ID>` renders the official verification receipt page directly—whether opened from a QR scan, pasted URL, or in-app preview button—without requiring server-side rewrite rules.
  - *Why*: Works reliably in static preview environments, iframes, and mobile browsers when scanning QR codes, while preserving seamless navigation back to either the Student or Admin portal.
  - *Alternatives Considered*: HTML5 History API paths (`/verify-receipt/:id`), which risk 404 errors on static hosting without custom fallback routing.

- **Decision 3: Real Scannable Vector QR Codes + Local Studio Food Imagery**
  - *Chosen Approach*: Render crisp SVG QR codes via `qrcode.react` encoding the full verification hash URL, and generate 6 bespoke studio-lit Indian food photographs locally mapped thoughtfully across the 17 menu items with resilient fallback frames.
  - *Why*: Ensures QR codes scan reliably on physical smartphones with zero external API latency, and guarantees zero broken food images across all environments while supporting custom image URLs for newly added admin items.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Hierarchy

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                     Browser localStorage + Storage Events                 │
│     (Session, 17-Item Menu Catalog, Orders Ledger, Staff Shift State)     │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │ Real-time cross-tab sync & mutations
┌────────────────────────────────────▼──────────────────────────────────────┐
│                       canteenService (Swappable API)                      │
│  auth() · getMenu() · updateMenuItem() · addMenuItem() · createOrder()    │
│  advanceOrderStatus() · getOrderById() · subscribe(onCrossTabChange)      │
└──────────────────┬─────────────────────────────┬──────────────────────────┘
                   │                             │
      ┌────────────▼────────────┐   ┌────────────▼────────────┐
      │     Root App Router     │   │  Direct Hash Route      │
      │  (Session & Hash Sync)  ├───►  #/verify-receipt/:id   │
      └───────┬─────────┬───────┘   │  Verification Receipt   │
              │         │           └─────────────────────────┘
   ┌──────────▼──┐   ┌──▼─────────────────────────────────────┐
   │ Login View  │   │          Authenticated Shell           │
   │ Student /   │   └──────────┬──────────────────┬──────────┘
   │ Admin Tabs  │              │                  │
   └─────────────┘   ┌──────────▼─────────┐  ┌─────▼───────────────────┐
                     │   Student Portal   │  │   Admin / Staff Portal  │
                     ├────────────────────┤  ├─────────────────────────┤
                     │ · Menu & Filters   │  │ · 5-Stage Kitchen Board │
                     │ · Slide-Out Cart   │  │ · Verify Order Lookup   │
                     │ · Demo Checkout    │  │ · Menu Stock & Pricing  │
                     │ · Live Order View  │  │ · Add New Dish Form     │
                     │ · QR E-Receipt     │  │ · Staff Profile & Shift │
                     │ · Student Profile  │  └─────────────────────────┘
                     └────────────────────┘
```

### Data Model & State

- **User Session (`session`)**: `{ role: 'student' | 'admin', fullName, dob, sinNumber?, loggedInAt }`
- **Menu Item (`menuItems[]`)**: `{ id, name, category, price, isVeg, inStock, description, imageUrl, prepTimeMins }`
- **Order Record (`orders[]`)**: `{ id, studentName, studentSin, studentDob, items: [{ itemId, name, price, quantity, isVeg }], totalAmount, paymentMethod: 'Demo UPI' | 'Campus Wallet', pickupSlot, cookingInstructions, status: 'Order Placed' | 'Under Process' | 'Prepared' | 'Placed for Collection' | 'Completed', createdAt, updatedAt }`
- **Staff Meta (`staffState`)**: `{ onDuty: boolean, roleTitle: 'Canteen Manager / Kitchen Admin' }`

### Interactive Component & State Mapping

- **Login Form**: Validates non-empty Full Name, valid DOB, and SIN format (for Students); persists session via `canteenService.login(...)` and transitions directly to the matching portal.
- **Student Menu & Cart**: Live search + category tabs + Veg-only filter operate instantaneously on `menuItems`; item steppers mutate local cart state; Cart Drawer validates non-empty cart and opens Demo Checkout Modal; confirming demo payment invokes `canteenService.createOrder(...)`, clears cart, opens the QR E-Receipt modal, and broadcasts a `storage` update to open Admin tabs.
- **QR E-Receipt & Verification Route**: Encodes full verification hash URL into `<QRCodeSVG>`; clicking **Preview / Scan Receipt Page** updates `window.location.hash` to `#/verify-receipt/<ORDER_ID>`; the Verification Page subscribes to `canteenService.subscribe(...)` so kitchen status changes reflect live on the receipt.
- **Admin Kitchen Board & Order Lookup**: Renders 5 workflow columns derived from `orders`; clicking a card's advance button calls `canteenService.advanceOrderStatus(orderId)` to step to the next stage; typing an Order ID in the Verify Lookup box searches `orders`, displays the verified order card, and lets staff jump to the verification receipt or advance/complete it immediately.
- **Admin Menu Manager**: Toggle switches call `canteenService.toggleItemStock(id)`, inline price inputs validate positive `₹` integers and call `canteenService.updateItemPrice(id, price)`, and the Add Dish modal validates fields and calls `canteenService.addMenuItem(...)`.
- **Profiles & Shift Controls**: Student Profile computes personal order totals and opens any historical E-Receipt on click; Admin Profile computes live daily order count, demo revenue (`₹`), and active kitchen orders while persisting the `On Duty / Off Duty` shift toggle.
