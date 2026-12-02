import {
  ORDER_STATUS_FLOW,
  type Order,
  type OrderLineItem,
  type OrderStatus,
  type PaymentMethod,
  type PickupSlot,
} from '../types/canteen';

interface CompactReceiptPayload {
  v: 1;
  id: string;
  sn: string;
  si: string;
  ps: PickupSlot;
  pm: PaymentMethod;
  ci?: string;
  it: Array<[string, number, number, 0 | 1]>;
  t: number;
  ca: string;
  ua?: string;
  st: OrderStatus;
}

export interface ParsedVerifyRoute {
  orderId: string;
  encodedData: string | null;
}

/**
 * Resolves the public origin + pathname for scannable QR URLs.
 * Uses window.location.origin when hosted on a published public domain,
 * and falls back to runtime APP_URL if opened inside localhost or an internal iframe.
 */
export function getPublicAppBaseUrl(): string {
  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const currentPathname =
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/';

  const isLocalOrInternal =
    !currentOrigin ||
    currentOrigin === 'null' ||
    /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i.test(
      currentOrigin
    ) ||
    currentOrigin.startsWith('file:') ||
    currentOrigin.startsWith('about:');

  if (!isLocalOrInternal) {
    return `${currentOrigin}${currentPathname}`;
  }

  const configuredUrl =
    typeof __APP_URL__ === 'string' ? __APP_URL__.trim() : '';
  if (
    configuredUrl &&
    configuredUrl !== 'MY_APP_URL' &&
    /^https?:\/\//i.test(configuredUrl)
  ) {
    return configuredUrl.endsWith('/') ? configuredUrl : `${configuredUrl}/`;
  }

  return `${currentOrigin}${currentPathname}`;
}

/**
 * Encodes an Order summary into a compact URL-safe Base64 string (UTF-8 safe).
 */
export function encodeReceiptPayload(order: Order): string {
  const payload: CompactReceiptPayload = {
    v: 1,
    id: order.id,
    sn: order.studentName,
    si: order.studentSin,
    ps: order.pickupSlot,
    pm: order.paymentMethod,
    ...(order.cookingInstructions ? { ci: order.cookingInstructions } : {}),
    it: order.items.map((line) => [
      line.name,
      line.quantity,
      line.price,
      line.isVeg ? 1 : 0,
    ]),
    t: order.totalAmount,
    ca: order.createdAt,
    ...(order.updatedAt && order.updatedAt !== order.createdAt
      ? { ua: order.updatedAt }
      : {}),
    st: order.status,
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

/**
 * Decodes a URL-safe Base64 receipt payload back into a full Order object.
 * Supports both compact keys (v:1) and verbose keys for maximum resilience.
 */
export function decodeReceiptPayload(encoded: string | null): Order | null {
  if (!encoded) return null;
  try {
    const cleaned = encoded.trim().replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (cleaned.length % 4)) % 4;
    const padded = cleaned + '='.repeat(padLength);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const jsonStr = new TextDecoder().decode(bytes);
    const raw = JSON.parse(jsonStr) as Record<string, unknown>;

    if (!raw || typeof raw !== 'object') return null;

    const id = String(raw.id || '').trim();
    const studentName = String(raw.sn || raw.studentName || '').trim();
    const studentSin = String(raw.si || raw.sin || raw.studentSin || '').trim();
    if (!id || !studentName) return null;

    const rawItems = Array.isArray(raw.it)
      ? raw.it
      : Array.isArray(raw.items)
        ? raw.items
        : [];

    const items: OrderLineItem[] = rawItems
      .map((entry, idx): OrderLineItem | null => {
        if (Array.isArray(entry) && entry.length >= 3) {
          return {
            itemId: `qr-item-${idx}`,
            name: String(entry[0] || 'Canteen Item'),
            quantity: Math.max(1, Math.round(Number(entry[1]) || 1)),
            price: Math.max(0, Math.round(Number(entry[2]) || 0)),
            isVeg: entry[3] !== 0,
          };
        }
        if (entry && typeof entry === 'object') {
          const obj = entry as Record<string, unknown>;
          return {
            itemId: String(obj.itemId || `qr-item-${idx}`),
            name: String(obj.name || 'Canteen Item'),
            quantity: Math.max(
              1,
              Math.round(Number(obj.qty ?? obj.quantity) || 1)
            ),
            price: Math.max(0, Math.round(Number(obj.price) || 0)),
            isVeg: obj.isVeg !== false,
          };
        }
        return null;
      })
      .filter((item): item is OrderLineItem => item !== null);

    const rawStatus = String(raw.st || raw.status || 'Order Placed') as OrderStatus;
    const status: OrderStatus = ORDER_STATUS_FLOW.includes(rawStatus)
      ? rawStatus
      : 'Order Placed';

    const createdAt = String(raw.ca || raw.createdAt || new Date().toISOString());
    const updatedAt = String(raw.ua || raw.updatedAt || createdAt);
    const totalAmount = Math.max(
      0,
      Math.round(
        Number(raw.t ?? raw.total ?? raw.totalAmount) ||
          items.reduce((sum, line) => sum + line.price * line.quantity, 0)
      )
    );

    const paymentMethod: PaymentMethod =
      raw.pm === 'Campus Wallet' || raw.paymentMethod === 'Campus Wallet'
        ? 'Campus Wallet'
        : 'Demo UPI';

    const pickupSlot = String(
      raw.ps || raw.pickupSlot || 'ASAP'
    ) as PickupSlot;

    return {
      id,
      studentName,
      studentSin: studentSin || 'N/A',
      studentDob: '',
      items,
      totalAmount,
      paymentMethod,
      pickupSlot,
      cookingInstructions: String(raw.ci || raw.cookingInstructions || ''),
      status,
      createdAt,
      updatedAt,
    };
  } catch {
    return null;
  }
}

/**
 * Builds a complete, self-contained verification URL for QR codes and sharing.
 * Example: https://app.domain/#/verify-receipt/CCC-260418?data=<base64url>
 */
export function buildVerifyReceiptUrl(order: Order): string {
  const baseUrl = getPublicAppBaseUrl();
  const encoded = encodeReceiptPayload(order);
  return `${baseUrl}#/verify-receipt/${encodeURIComponent(order.id)}?data=${encoded}`;
}

/**
 * Builds the hash path portion for in-app navigation to the verification page.
 */
export function buildVerifyReceiptHash(order: Order): string {
  const encoded = encodeReceiptPayload(order);
  return `#/verify-receipt/${encodeURIComponent(order.id)}?data=${encoded}`;
}

/**
 * Parses either `#/verify-receipt/<ORDER_ID>?data=...` OR `?receipt=<ORDER_ID>&data=...`
 * from the current browser location so public verification works without auth.
 */
export function parseVerifyRouteFromLocation(): ParsedVerifyRoute | null {
  if (typeof window === 'undefined') return null;

  const hash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search || '');

  // Pattern 1: #/verify-receipt/<ORDER_ID>(?data=...)
  const hashMatch = hash.match(/^#\/verify-receipt\/([^?#]+)(?:\?(.*))?$/i);
  if (hashMatch) {
    let orderId = hashMatch[1];
    try {
      orderId = decodeURIComponent(orderId);
    } catch {
      // keep raw segment
    }
    const hashParams = new URLSearchParams(hashMatch[2] || '');
    const encodedData = hashParams.get('data') || searchParams.get('data');
    return { orderId, encodedData };
  }

  // Pattern 2: ?receipt=<ORDER_ID>(&data=...)
  const receiptParam = searchParams.get('receipt');
  if (receiptParam && receiptParam.trim()) {
    return {
      orderId: receiptParam.trim(),
      encodedData: searchParams.get('data'),
    };
  }

  return null;
}
