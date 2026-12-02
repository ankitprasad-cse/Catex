import type {
  CreateOrderInput,
  MenuItem,
  NewMenuItemInput,
  Order,
  OrderStatus,
  StaffState,
  UserSession,
} from '../types/canteen';

export declare const STORAGE_KEYS: {
  SESSION: string;
  MENU: string;
  MENU_VERSION: string;
  ORDERS: string;
  STAFF: string;
};

export declare const HERO_IMAGE: string;
export declare const ORDER_WORKFLOW: OrderStatus[];
export declare const INITIAL_MENU: MenuItem[];

export declare const canteenService: {
  getSession(): UserSession | null;
  loginStudent(input: { fullName: string; dob: string; sinNumber: string }): UserSession;
  loginAdmin(input: { fullName: string; dob: string }): UserSession;
  logout(): void;

  getMenu(): MenuItem[];
  toggleMenuItemStock(itemId: string): MenuItem[];
  updateMenuItemPrice(itemId: string, newPrice: number): MenuItem[];
  addMenuItem(input: NewMenuItemInput): MenuItem;

  getOrders(): Order[];
  getOrdersByStudent(sinNumber: string): Order[];
  getOrderById(orderId: string): Order | null;
  createOrder(input: CreateOrderInput): Order;
  advanceOrderStatus(orderId: string): Order | null;
  setOrderStatus(orderId: string, status: OrderStatus): Order | null;

  getStaffState(): StaffState;
  toggleStaffDuty(): StaffState;

  subscribe(listener: (changedKey: string) => void): () => void;
};
