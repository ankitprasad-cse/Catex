export type UserRole = 'student' | 'admin';

export interface UserSession {
  role: UserRole;
  fullName: string;
  dob: string;
  sinNumber?: string;
  loggedInAt: string;
}

export type MenuCategory =
  | 'Breakfast'
  | 'Snacks & Rolls'
  | 'Meals & Combos'
  | 'Beverages';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  isVeg: boolean;
  inStock: boolean;
  description: string;
  imageUrl: string;
  imagePosition?: string;
  prepTimeMins: number;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export type PickupSlot =
  | 'ASAP'
  | '11:00 AM Break'
  | '1:15 PM Lunch'
  | '4:00 PM';

export type PaymentMethod = 'Demo UPI' | 'Campus Wallet';

export type OrderStatus =
  | 'Order Placed'
  | 'Under Process'
  | 'Prepared'
  | 'Placed for Collection'
  | 'Completed';

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'Order Placed',
  'Under Process',
  'Prepared',
  'Placed for Collection',
  'Completed',
];

export const PICKUP_SLOTS: PickupSlot[] = [
  'ASAP',
  '11:00 AM Break',
  '1:15 PM Lunch',
  '4:00 PM',
];

export const MENU_CATEGORIES: MenuCategory[] = [
  'Breakfast',
  'Snacks & Rolls',
  'Meals & Combos',
  'Beverages',
];

export interface OrderLineItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface Order {
  id: string;
  studentName: string;
  studentSin: string;
  studentDob: string;
  items: OrderLineItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  pickupSlot: PickupSlot;
  cookingInstructions: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StaffState {
  onDuty: boolean;
  roleTitle: string;
}

export interface CreateOrderInput {
  studentName: string;
  studentSin: string;
  studentDob: string;
  items: OrderLineItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  pickupSlot: PickupSlot;
  cookingInstructions: string;
}

export interface NewMenuItemInput {
  name: string;
  category: MenuCategory;
  price: number;
  isVeg: boolean;
  description: string;
  imageUrl: string;
  prepTimeMins?: number;
}
