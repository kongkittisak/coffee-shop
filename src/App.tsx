import React from 'react';
import { User, RealtimeChannel } from '@supabase/supabase-js';
import { Bell, CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import {
  BEANS_MENU,
  COFFEE_MENU,
  DELIVERY_FEE_THB,
  INITIAL_REVIEWS,
} from './data/catalog';
import {
  fetchOrders,
  fetchShopReviews,
  fetchSurveys,
  generateOrderNumber,
  insertShopReviewToStore,
  insertSurveyToStore,
  mapOrderRow,
  mapSurveyRow,
  saveCachedOrders,
  saveCachedReviews,
  saveCachedSurveys,
  upsertOrderToStore,
} from './lib/orderStore';
import {
  playNewOrderStaffAlert,
  playOrderReadyChime,
  unlockAudio,
} from './lib/sound';
import { supabase } from './lib/supabase';
import type {
  AtmosphereReview,
  CartItem,
  FulfillmentType,
  OrderRecord,
  PageRoute,
  ProductItem,
  SatisfactionSurvey,
  ToastAlert,
} from './types/coffee';
import { Navbar } from './components/Navbar';
import { AtmospherePage } from './components/AtmospherePage';
import { ProductCatalogPage } from './components/ProductCatalogPage';
import { MenuGateNotice } from './components/MenuGateNotice';
import { AuthModal } from './components/AuthModal';
import { OrdersPage } from './components/OrdersPage';
import { PaymentQrModal } from './components/PaymentQrModal';
import { SatisfactionModal } from './components/SatisfactionModal';
import { StaffConsolePage } from './components/StaffConsolePage';

export default function App() {
  const [route, setRoute] = React.useState<PageRoute>('reviews');
  const [user, setUser] = React.useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = React.useState(false);
  const [authModalMode, setAuthModalMode] = React.useState<'login' | 'register'>(
    'login'
  );

  const [reviews, setReviews] = React.useState<AtmosphereReview[]>(INITIAL_REVIEWS);
  const [orders, setOrders] = React.useState<OrderRecord[]>([]);
  const [surveys, setSurveys] = React.useState<SatisfactionSurvey[]>([]);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [needsSchemaSetup, setNeedsSchemaSetup] = React.useState(false);

  const [qrOrder, setQrOrder] = React.useState<OrderRecord | null>(null);
  const [surveyOrder, setSurveyOrder] = React.useState<OrderRecord | null>(null);
  const [toasts, setToasts] = React.useState<ToastAlert[]>([]);

  const realtimeChannelRef = React.useRef<RealtimeChannel | null>(null);
  const userEmailRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    userEmailRef.current = user?.email || null;
  }, [user]);

  const pushToast = React.useCallback(
    (toast: Omit<ToastAlert, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 6500);
    },
    []
  );

  const mergeOrder = React.useCallback((incoming: OrderRecord) => {
    setOrders((prev) => {
      const exists = prev.some((item) => item.id === incoming.id);
      const next = exists
        ? prev.map((item) => (item.id === incoming.id ? incoming : item))
        : [incoming, ...prev];
      next.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      saveCachedOrders(next);
      return next;
    });
  }, []);

  const mergeSurvey = React.useCallback((incoming: SatisfactionSurvey) => {
    setSurveys((prev) => {
      if (prev.some((item) => item.id === incoming.id)) return prev;
      const next = [incoming, ...prev];
      saveCachedSurveys(next);
      return next;
    });
  }, []);

  // Initialize Supabase Auth session
  React.useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        setUser(session?.user || null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load initial orders, surveys, and reviews from Supabase
  React.useEffect(() => {
    let cancelled = false;
    async function loadAll() {
      const [ordersRes, surveysRes, reviewsRes] = await Promise.all([
        fetchOrders(),
        fetchSurveys(),
        fetchShopReviews(),
      ]);
      if (cancelled) return;
      setOrders(ordersRes.data);
      setSurveys(surveysRes.data);
      if (reviewsRes.data.length > 0) {
        setReviews(reviewsRes.data);
      }
      setNeedsSchemaSetup(
        ordersRes.needsSchemaSetup || surveysRes.needsSchemaSetup
      );
    }
    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  // Realtime sync via Supabase Broadcast + Postgres Changes
  React.useEffect(() => {
    const channel = supabase.channel('baanmai-roastery-live', {
      config: { broadcast: { self: false } },
    });

    channel
      .on('broadcast', { event: 'order:upsert' }, ({ payload }) => {
        if (!payload?.order) return;
        const incoming = payload.order as OrderRecord;
        mergeOrder(incoming);

        if (payload.kind === 'new_confirmed_for_staff') {
          playNewOrderStaffAlert();
          pushToast({
            title: `ออร์เดอร์ใหม่ ${incoming.orderNumber}`,
            message: `${incoming.customerName} (${
              incoming.fulfillmentType === 'pickup' ? 'รับที่ร้าน' : 'จัดส่ง'
            }) ยืนยันชำระเงินแล้ว`,
            tone: 'info',
            orderNumber: incoming.orderNumber,
          });
        }

        if (payload.kind === 'customer_ready_alert') {
          const isMine =
            !userEmailRef.current ||
            userEmailRef.current.toLowerCase() ===
              incoming.customerEmail.toLowerCase();
          if (isMine) {
            playOrderReadyChime();
            pushToast({
              title:
                incoming.status === 'shipping'
                  ? `ออร์เดอร์ ${incoming.orderNumber} กำลังจัดส่ง`
                  : `ออร์เดอร์ ${incoming.orderNumber} พร้อมรับแล้ว`,
              message:
                incoming.status === 'shipping'
                  ? 'พนักงานผลิตสินค้าเสร็จแล้วและกำลังจัดส่งถึงคุณ'
                  : 'เครื่องดื่ม/เมล็ดกาแฟของคุณพร้อมรับที่เคาน์เตอร์ร้านแล้ว',
              tone: 'success',
              orderNumber: incoming.orderNumber,
            });
          }
        }
      })
      .on('broadcast', { event: 'survey:created' }, ({ payload }) => {
        if (!payload?.survey) return;
        const survey = payload.survey as SatisfactionSurvey;
        mergeSurvey(survey);
        pushToast({
          title: `ได้รับผลประเมิน ${survey.score}/10`,
          message: `จากออร์เดอร์ ${survey.orderNumber} (${survey.customerName})`,
          tone: 'info',
        });
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.new && typeof payload.new === 'object') {
            mergeOrder(mapOrderRow(payload.new as Parameters<typeof mapOrderRow>[0]));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'satisfaction_surveys' },
        (payload) => {
          if (payload.new && typeof payload.new === 'object') {
            mergeSurvey(
              mapSurveyRow(payload.new as Parameters<typeof mapSurveyRow>[0])
            );
          }
        }
      )
      .subscribe();

    realtimeChannelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      realtimeChannelRef.current = null;
    };
  }, [mergeOrder, mergeSurvey, pushToast]);

  const broadcastEvent = React.useCallback(
    async (event: string, payload: Record<string, unknown>) => {
      if (!realtimeChannelRef.current) return;
      try {
        await realtimeChannelRef.current.send({
          type: 'broadcast',
          event,
          payload,
        });
      } catch {
        // ignore transient socket send errors
      }
    },
    []
  );

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCart([]);
    setRoute('reviews');
    pushToast({
      title: 'ออกจากระบบแล้ว',
      message: 'ขอบคุณที่แวะมาเยี่ยมชมโรงคั่วบ้านไม้',
      tone: 'info',
    });
  };

  const handleAddToCart = (product: ProductItem, option: string) => {
    unlockAudio();
    const cartKey = `${product.id}__${option}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { cartKey, product, quantity: 1, option }];
    });
    pushToast({
      title: 'เพิ่มลงตะกร้าแล้ว',
      message: `${product.name} (${option})`,
      tone: 'success',
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  // Step 1: Create order and open PromptPay QR modal
  const handleCreateOrderFromCart = async (params: {
    fulfillmentType: FulfillmentType;
    customerName: string;
    deliveryPhone?: string;
    deliveryAddress?: string;
  }) => {
    if (!user || cart.length === 0) return;

    const now = new Date().toISOString();
    const subtotal = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const deliveryFee =
      params.fulfillmentType === 'delivery' ? DELIVERY_FEE_THB : 0;

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderNumber: generateOrderNumber(orders),
      customerEmail: user.email || '',
      customerName: params.customerName,
      fulfillmentType: params.fulfillmentType,
      deliveryPhone: params.deliveryPhone,
      deliveryAddress: params.deliveryAddress,
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        category: item.product.category,
        option: item.option,
        quantity: item.quantity,
        unitPrice: item.product.price,
      })),
      subtotal,
      deliveryFee,
      totalAmount: subtotal + deliveryFee,
      status: 'awaiting_payment',
      createdAt: now,
      updatedAt: now,
    };

    mergeOrder(newOrder);
    setCart([]);
    setQrOrder(newOrder);

    const res = await upsertOrderToStore(newOrder);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);
    await broadcastEvent('order:upsert', { order: newOrder, kind: 'created' });
  };

  // Step 2: Mark paid via QR and return to Orders page to confirm order
  const handleMarkPaidAndReturn = async (order: OrderRecord) => {
    const now = new Date().toISOString();
    const updated: OrderRecord = {
      ...order,
      status: 'awaiting_confirmation',
      paymentConfirmedAt: now,
      updatedAt: now,
    };
    mergeOrder(updated);
    setQrOrder(null);
    setRoute('orders');

    const res = await upsertOrderToStore(updated);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);
    await broadcastEvent('order:upsert', { order: updated, kind: 'paid' });

    pushToast({
      title: 'บันทึกการชำระเงินแล้ว',
      message: 'กรุณากดปุ่ม “ยืนยันออร์เดอร์และส่งให้พนักงาน” เพื่อรับหมายเลขคิว',
      tone: 'success',
    });
  };

  // Step 3: Confirm order -> issue order number & send to Staff
  const handleConfirmOrderToStaff = async (order: OrderRecord) => {
    const now = new Date().toISOString();
    const updated: OrderRecord = {
      ...order,
      status: 'pending_staff',
      orderConfirmedAt: now,
      updatedAt: now,
    };
    mergeOrder(updated);

    const res = await upsertOrderToStore(updated);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);
    playNewOrderStaffAlert();
    await broadcastEvent('order:upsert', {
      order: updated,
      kind: 'new_confirmed_for_staff',
    });

    pushToast({
      title: `ยืนยันออร์เดอร์ ${updated.orderNumber} สำเร็จ`,
      message: 'ระบบส่งหมายเลขคำสั่งซื้อไปยังพนักงานเรียบร้อยแล้ว',
      tone: 'success',
      orderNumber: updated.orderNumber,
    });
  };

  // Step 4 (Staff): Accept order & start making
  const handleStaffAcceptOrder = async (order: OrderRecord) => {
    const now = new Date().toISOString();
    const updated: OrderRecord = {
      ...order,
      status: 'preparing',
      acceptedAt: now,
      updatedAt: now,
    };
    mergeOrder(updated);

    const res = await upsertOrderToStore(updated);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);
    await broadcastEvent('order:upsert', { order: updated, kind: 'accepted' });

    pushToast({
      title: `รับออร์เดอร์ ${updated.orderNumber} แล้ว`,
      message: 'เริ่มผลิต/จัดเตรียมสินค้า',
      tone: 'info',
    });
  };

  // Step 5 (Staff): Finish making -> play audio alert & switch to ready/shipping
  const handleStaffMarkReadyOrShipping = async (order: OrderRecord) => {
    const now = new Date().toISOString();
    const nextStatus =
      order.fulfillmentType === 'pickup' ? 'ready' : 'shipping';
    const updated: OrderRecord = {
      ...order,
      status: nextStatus,
      readyAt: now,
      updatedAt: now,
    };
    mergeOrder(updated);

    const res = await upsertOrderToStore(updated);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);

    // Play chime immediately on active browser & broadcast to all clients
    playOrderReadyChime();
    await broadcastEvent('order:upsert', {
      order: updated,
      kind: 'customer_ready_alert',
    });

    pushToast({
      title:
        nextStatus === 'shipping'
          ? `ออร์เดอร์ ${updated.orderNumber} กำลังจัดส่ง`
          : `ออร์เดอร์ ${updated.orderNumber} พร้อมรับสินค้า`,
      message: 'ส่งเสียงแจ้งเตือนไปยังผู้รับสินค้าเรียบร้อยแล้ว',
      tone: 'success',
      orderNumber: updated.orderNumber,
    });
  };

  // Step 6 (Customer): Confirm receipt -> pop up 0-10 Satisfaction modal
  const handleConfirmReceived = async (order: OrderRecord) => {
    const now = new Date().toISOString();
    const updated: OrderRecord = {
      ...order,
      status: 'completed',
      receivedAt: now,
      updatedAt: now,
    };
    mergeOrder(updated);
    setSurveyOrder(updated);

    const res = await upsertOrderToStore(updated);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);
    await broadcastEvent('order:upsert', { order: updated, kind: 'completed' });
  };

  // Step 7: Submit Satisfaction Survey (0-10) to shop
  const handleSubmitSurvey = async (
    order: OrderRecord,
    score: number,
    comment: string
  ) => {
    const now = new Date().toISOString();
    const survey: SatisfactionSurvey = {
      id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      score,
      comment,
      fulfillmentType: order.fulfillmentType,
      createdAt: now,
    };

    const updatedOrder: OrderRecord = {
      ...order,
      surveyScore: score,
      updatedAt: now,
    };

    mergeSurvey(survey);
    mergeOrder(updatedOrder);
    setSurveyOrder(null);

    const [surveyRes, orderRes] = await Promise.all([
      insertSurveyToStore(survey),
      upsertOrderToStore(updatedOrder),
    ]);
    if (surveyRes.needsSchemaSetup || orderRes.needsSchemaSetup) {
      setNeedsSchemaSetup(true);
    }

    await Promise.all([
      broadcastEvent('survey:created', { survey }),
      broadcastEvent('order:upsert', { order: updatedOrder, kind: 'surveyed' }),
    ]);

    pushToast({
      title: 'ขอบคุณสำหรับคะแนนประเมิน',
      message: `ส่งคะแนน ${score}/10 ให้กับทางร้านเรียบร้อยแล้ว`,
      tone: 'success',
    });
  };

  const handleAddReview = async (
    reviewInput: Omit<AtmosphereReview, 'id' | 'createdAt'>
  ) => {
    const newReview: AtmosphereReview = {
      ...reviewInput,
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => {
      const next = [newReview, ...prev];
      saveCachedReviews(next);
      return next;
    });
    const res = await insertShopReviewToStore(newReview);
    if (res.needsSchemaSetup) setNeedsSchemaSetup(true);

    pushToast({
      title: 'เผยแพร่รีวิวเรียบร้อยแล้ว',
      message: 'ขอบคุณที่ร่วมแบ่งปันบรรยากาศของโรงคั่วบ้านไม้',
      tone: 'success',
    });
  };

  const customerOrders = React.useMemo(() => {
    if (!user?.email) return [];
    const mine = orders.filter(
      (o) => o.customerEmail.toLowerCase() === user.email?.toLowerCase()
    );
    return mine;
  }, [orders, user]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeCustomerOrderCount = customerOrders.filter(
    (o) => o.status !== 'completed'
  ).length;
  const staffPendingCount = orders.filter(
    (o) => o.status === 'pending_staff'
  ).length;

  const averageSatisfaction =
    surveys.length > 0
      ? surveys.reduce((sum, s) => sum + s.score, 0) / surveys.length
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F1] text-[#171614]">
      <Navbar
        currentRoute={route}
        onNavigate={setRoute}
        user={user}
        cartCount={cartCount}
        activeOrderCount={activeCustomerOrderCount}
        staffPendingCount={staffPendingCount}
        onOpenAuth={() => openAuth('login')}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {route === 'reviews' && (
          <AtmospherePage
            reviews={reviews}
            user={user}
            onNavigate={setRoute}
            onOpenAuth={openAuth}
            onAddReview={handleAddReview}
            averageSatisfaction={averageSatisfaction}
            totalSurveys={surveys.length}
          />
        )}

        {route === 'coffee' &&
          (user ? (
            <ProductCatalogPage
              category="coffee"
              products={COFFEE_MENU}
              cartCount={cartCount}
              onAddToCart={handleAddToCart}
              onGoToOrders={() => setRoute('orders')}
            />
          ) : (
            <MenuGateNotice
              sectionName="เมนูกาแฟต่างๆ"
              onOpenAuth={() => openAuth('login')}
              onBackToReviews={() => setRoute('reviews')}
            />
          ))}

        {route === 'beans' &&
          (user ? (
            <ProductCatalogPage
              category="bean"
              products={BEANS_MENU}
              cartCount={cartCount}
              onAddToCart={handleAddToCart}
              onGoToOrders={() => setRoute('orders')}
            />
          ) : (
            <MenuGateNotice
              sectionName="เมนูขายเมล็ดกาแฟ"
              onOpenAuth={() => openAuth('login')}
              onBackToReviews={() => setRoute('reviews')}
            />
          ))}

        {route === 'orders' &&
          (user ? (
            <OrdersPage
              cart={cart}
              orders={customerOrders}
              defaultName={
                (user.user_metadata?.full_name as string) ||
                user.email?.split('@')[0] ||
                ''
              }
              onUpdateQty={handleUpdateQty}
              onRemoveCartItem={handleRemoveCartItem}
              onCreateOrderFromCart={handleCreateOrderFromCart}
              onOpenQrModal={setQrOrder}
              onConfirmOrderToStaff={handleConfirmOrderToStaff}
              onConfirmReceived={handleConfirmReceived}
              onOpenSurveyForOrder={setSurveyOrder}
              onNavigate={setRoute}
            />
          ) : (
            <MenuGateNotice
              sectionName="รายการคำสั่งซื้อ"
              onOpenAuth={() => openAuth('login')}
              onBackToReviews={() => setRoute('reviews')}
            />
          ))}

        {route === 'staff' && (
          <StaffConsolePage
            orders={orders}
            surveys={surveys}
            needsSchemaSetup={needsSchemaSetup}
            onAcceptOrder={handleStaffAcceptOrder}
            onMarkReadyOrShipping={handleStaffMarkReadyOrShipping}
          />
        )}
      </main>

      <footer className="border-t border-[#DFDDD5] bg-[#F6F5F1]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-[#5F5B54] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-[#171614]">
              โรงคั่วบ้านไม้ (Baan Mai Roastery)
            </p>
            <p>เปิดทุกวัน 07:30 – 18:00 น. · ซอยอารีย์สัมพันธ์ กรุงเทพมหานคร</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setRoute('reviews')}
              className="cursor-pointer hover:text-[#171614]"
            >
              บรรยากาศร้าน
            </button>
            <button
              type="button"
              onClick={() => setRoute('coffee')}
              className="cursor-pointer hover:text-[#171614]"
            >
              เมนูกาแฟ
            </button>
            <button
              type="button"
              onClick={() => setRoute('beans')}
              className="cursor-pointer hover:text-[#171614]"
            >
              เมล็ดกาแฟ
            </button>
            <button
              type="button"
              onClick={() => setRoute('staff')}
              className="cursor-pointer hover:text-[#171614]"
            >
              สำหรับพนักงาน
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(email) => {
          pushToast({
            title: 'เข้าสู่ระบบเรียบร้อย',
            message: `ยินดีต้อนรับ ${email}`,
            tone: 'success',
          });
          if (route === 'reviews') setRoute('coffee');
        }}
      />

      <PaymentQrModal
        order={qrOrder}
        onClose={() => setQrOrder(null)}
        onMarkPaidAndReturn={handleMarkPaidAndReturn}
      />

      <SatisfactionModal
        order={surveyOrder}
        onClose={() => setSurveyOrder(null)}
        onSubmit={handleSubmitSurvey}
      />

      {/* Toast alerts */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 pl-4 sm:pl-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="animate-gentle-rise flex items-start gap-3 rounded-lg border border-[#DFDDD5] bg-white p-4 shadow-lg"
            >
              <div className="mt-0.5 shrink-0">
                {toast.tone === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 text-[#1F4A3C]" />
                ) : toast.tone === 'warning' || toast.tone === 'error' ? (
                  <AlertCircle className="h-4 w-4 text-[#8A5A33]" />
                ) : toast.orderNumber ? (
                  <Bell className="h-4 w-4 text-[#1F4A3C]" />
                ) : (
                  <Info className="h-4 w-4 text-[#5F5B54]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#171614]">
                  {toast.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5F5B54]">
                  {toast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                }
                aria-label="ปิดการแจ้งเตือน"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#5F5B54] hover:bg-[#ECEAE3]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
