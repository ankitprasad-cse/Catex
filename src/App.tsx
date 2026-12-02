import { useCallback, useEffect, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { LoginView } from './components/LoginView';
import { StudentPortal } from './components/StudentPortal';
import { ToastBanner } from './components/ToastBanner';
import { VerifyReceiptPage } from './components/VerifyReceiptPage';
import { canteenService } from './services/canteenService';
import type {
  MenuItem,
  Order,
  StaffState,
  UserSession,
} from './types/canteen';

import {
  buildVerifyReceiptHash,
  decodeReceiptPayload,
  parseVerifyRouteFromLocation,
  type ParsedVerifyRoute,
} from './utils/receiptPayload';

export default function App() {
  const [verifyRoute, setVerifyRoute] = useState<ParsedVerifyRoute | null>(() =>
    parseVerifyRouteFromLocation()
  );
  const [session, setSession] = useState<UserSession | null>(() =>
    canteenService.getSession()
  );
  const [menu, setMenu] = useState<MenuItem[]>(() => canteenService.getMenu());
  const [orders, setOrders] = useState<Order[]>(() =>
    canteenService.getOrders()
  );
  const [staffState, setStaffState] = useState<StaffState>(() =>
    canteenService.getStaffState()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  // Auto-dismiss toast after 3.5s
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Listen to both hashchange and popstate for #/verify-receipt/<ORDER_ID> and ?receipt=
  useEffect(() => {
    const syncVerifyRoute = () => {
      setVerifyRoute(parseVerifyRouteFromLocation());
    };
    window.addEventListener('hashchange', syncVerifyRoute);
    window.addEventListener('popstate', syncVerifyRoute);
    return () => {
      window.removeEventListener('hashchange', syncVerifyRoute);
      window.removeEventListener('popstate', syncVerifyRoute);
    };
  }, []);

  // Live Cross-Tab & Same-Tab Synchronization via canteenService (window 'storage' event)
  useEffect(() => {
    return canteenService.subscribe(() => {
      setMenu(canteenService.getMenu());
      setOrders(canteenService.getOrders());
      setStaffState(canteenService.getStaffState());
    });
  }, []);

  const handleOpenVerifyPage = useCallback(
    (orderId: string) => {
      const targetOrder =
        orders.find((o) => o.id.toUpperCase() === orderId.toUpperCase()) ||
        canteenService.getOrderById(orderId);
      if (targetOrder) {
        window.location.hash = buildVerifyReceiptHash(targetOrder);
      } else {
        window.location.hash = `#/verify-receipt/${encodeURIComponent(orderId)}`;
      }
      setVerifyRoute(parseVerifyRouteFromLocation());
    },
    [orders]
  );

  const handleExitVerifyPage = useCallback(() => {
    const cleanUrl = `${window.location.pathname}`;
    window.history.replaceState(null, '', cleanUrl);
    setVerifyRoute(null);
  }, []);

  const handleLogout = useCallback(() => {
    canteenService.logout();
    setSession(null);
    showToast('You have been logged out.');
  }, [showToast]);

  const handleLoginSuccess = useCallback(
    (nextSession: UserSession) => {
      setSession(nextSession);
      showToast(
        nextSession.role === 'student'
          ? `Welcome to CanteenX, ${nextSession.fullName}!`
          : `CanteenX Kitchen Console ready, ${nextSession.fullName}.`
      );
    },
    [showToast]
  );

  // 1. Public Verification Route (No Auth Required): handles #/verify-receipt/ and ?receipt=
  if (verifyRoute) {
    const liveOrder =
      orders.find(
        (order) => order.id.toUpperCase() === verifyRoute.orderId.toUpperCase()
      ) || null;
    const decodedFallbackOrder = liveOrder
      ? null
      : decodeReceiptPayload(verifyRoute.encodedData);
    const resolvedOrder = liveOrder || decodedFallbackOrder;

    return (
      <>
        <VerifyReceiptPage
          orderId={verifyRoute.orderId}
          order={resolvedOrder}
          isLiveSynced={Boolean(liveOrder)}
          onBackToApp={handleExitVerifyPage}
        />
        <ToastBanner
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      </>
    );
  }

  // Unauthenticated Login View
  if (!session) {
    return (
      <>
        <LoginView onLoginSuccess={handleLoginSuccess} />
        <ToastBanner
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      </>
    );
  }

  // Authenticated Student or Admin Portal
  return (
    <>
      {session.role === 'student' ? (
        <StudentPortal
          session={session}
          menu={menu}
          orders={orders}
          onLogout={handleLogout}
          onOpenVerifyPage={handleOpenVerifyPage}
          onNotify={showToast}
        />
      ) : (
        <AdminPortal
          session={session}
          menu={menu}
          orders={orders}
          staffState={staffState}
          onLogout={handleLogout}
          onOpenVerifyPage={handleOpenVerifyPage}
          onNotify={showToast}
        />
      )}
      <ToastBanner
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </>
  );
}
