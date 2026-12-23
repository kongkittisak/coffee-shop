import React from 'react';
import {
  Minus,
  Plus,
  Trash2,
  QrCode,
  Volume2,
  CheckCircle2,
  Truck,
  Store,
  Star,
} from 'lucide-react';
import { DELIVERY_FEE_THB, ORDER_STATUS_META } from '../data/catalog';
import type {
  CartItem,
  FulfillmentType,
  OrderRecord,
  PageRoute,
} from '../types/coffee';
import { unlockAudio } from '../lib/sound';

interface OrdersPageProps {
  cart: CartItem[];
  orders: OrderRecord[];
  defaultName: string;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveCartItem: (cartKey: string) => void;
  onCreateOrderFromCart: (params: {
    fulfillmentType: FulfillmentType;
    customerName: string;
    deliveryPhone?: string;
    deliveryAddress?: string;
  }) => Promise<void>;
  onOpenQrModal: (order: OrderRecord) => void;
  onConfirmOrderToStaff: (order: OrderRecord) => Promise<void>;
  onConfirmReceived: (order: OrderRecord) => Promise<void>;
  onOpenSurveyForOrder: (order: OrderRecord) => void;
  onNavigate: (route: PageRoute) => void;
}

export function OrdersPage({
  cart,
  orders,
  defaultName,
  onUpdateQty,
  onRemoveCartItem,
  onCreateOrderFromCart,
  onOpenQrModal,
  onConfirmOrderToStaff,
  onConfirmReceived,
  onOpenSurveyForOrder,
  onNavigate,
}: OrdersPageProps) {
  const [fulfillmentType, setFulfillmentType] =
    React.useState<FulfillmentType>('pickup');
  const [customerName, setCustomerName] = React.useState(defaultName);
  const [deliveryPhone, setDeliveryPhone] = React.useState('');
  const [deliveryAddress, setDeliveryAddress] = React.useState('');
  const [formError, setFormError] = React.useState('');
  const [creating, setCreating] = React.useState(false);

  React.useEffect(() => {
    if (!customerName && defaultName) {
      setCustomerName(defaultName);
    }
  }, [defaultName, customerName]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee =
    cart.length > 0 && fulfillmentType === 'delivery' ? DELIVERY_FEE_THB : 0;
  const totalAmount = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    unlockAudio();

    if (cart.length === 0) return;
    if (!customerName.trim()) {
      setFormError('กรุณากรอกชื่อผู้รับสินค้า');
      return;
    }
    if (fulfillmentType === 'delivery') {
      if (!deliveryPhone.trim()) {
        setFormError('กรุณากรอกเบอร์โทรศัพท์สำหรับจัดส่ง');
        return;
      }
      if (!deliveryAddress.trim()) {
        setFormError('กรุณากรอกที่อยู่จัดส่งให้ครบถ้วน');
        return;
      }
    }

    setCreating(true);
    try {
      await onCreateOrderFromCart({
        fulfillmentType,
        customerName: customerName.trim(),
        deliveryPhone:
          fulfillmentType === 'delivery' ? deliveryPhone.trim() : undefined,
        deliveryAddress:
          fulfillmentType === 'delivery' ? deliveryAddress.trim() : undefined,
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#DFDDD5] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#171614]">
            คำสั่งซื้อและการชำระเงิน
          </h1>
          <p className="mt-1 text-sm text-[#5F5B54]">
            ตรวจสอบตะกร้า ชำระผ่าน PromptPay QR Code ยืนยันออร์เดอร์ส่งให้พนักงาน
            และติดตามสถานะแบบเรียลไทม์พร้อมเสียงเตือน
          </p>
        </div>
        <button
          type="button"
          onClick={() => unlockAudio()}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[#DFDDD5] bg-white px-3.5 text-xs font-medium text-[#5F5B54] hover:bg-[#ECEAE3] hover:text-[#171614] whitespace-nowrap shrink-0"
        >
          <Volume2 className="h-4 w-4" />
          <span>เปิดรับเสียงแจ้งเตือน</span>
        </button>
      </div>

      {/* Cart & Checkout Section */}
      {cart.length > 0 ? (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 rounded-lg border border-[#DFDDD5] bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#171614]">
              สินค้าในตะกร้า ({cart.reduce((s, i) => s + i.quantity, 0)} ชิ้น)
            </h2>
            <div className="divide-y divide-[#ECEAE3]">
              {cart.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#171614]">
                      {item.product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5F5B54]">
                      {item.product.category === 'coffee' ? 'เมนูกาแฟ' : 'เมล็ดกาแฟ'}
                      {' · '}
                      {item.option}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-md border border-[#DFDDD5]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, -1)}
                        aria-label="ลดจำนวน"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#5F5B54] hover:bg-[#ECEAE3]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs tabular-nums text-[#171614]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                        aria-label="เพิ่มจำนวน"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#5F5B54] hover:bg-[#ECEAE3]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="w-16 text-right font-mono text-sm tabular-nums text-[#171614]">
                      ฿{item.product.price * item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveCartItem(item.cartKey)}
                      aria-label="ลบสินค้า"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#5F5B54] hover:bg-[#ECEAE3] hover:text-[#171614]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCheckout}
            className="space-y-5 rounded-lg border border-[#DFDDD5] bg-white p-6 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-[#171614]">
              เลือกรูปแบบการรับสินค้า
            </h2>

            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#ECEAE3] p-1">
              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  fulfillmentType === 'pickup'
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#5F5B54] hover:text-[#171614]'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                <span>รับที่ร้าน (ฟรี)</span>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  fulfillmentType === 'delivery'
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#5F5B54] hover:text-[#171614]'
                }`}
              >
                <Truck className="h-3.5 w-3.5" />
                <span>จัดส่ง (+฿{DELIVERY_FEE_THB})</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#171614]">
                  ชื่อผู้รับสินค้า
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="ชื่อ-นามสกุลผู้รับ"
                  className="h-10 w-full rounded-md border border-[#DFDDD5] px-3 text-sm focus:border-[#1F4A3C] focus:outline-none"
                  required
                />
              </div>

              {fulfillmentType === 'delivery' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#171614]">
                      เบอร์โทรศัพท์ติดต่อ
                    </label>
                    <input
                      type="tel"
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      placeholder="08X-XXX-XXXX"
                      className="h-10 w-full rounded-md border border-[#DFDDD5] px-3 text-sm focus:border-[#1F4A3C] focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#171614]">
                      ที่อยู่จัดส่ง
                    </label>
                    <textarea
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="บ้านเลขที่ ซอย ถนน แขวง เขต จังหวัด รหัสไปรษณีย์"
                      className="w-full rounded-md border border-[#DFDDD5] px-3 py-2 text-sm focus:border-[#1F4A3C] focus:outline-none"
                      required
                    />
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2 border-t border-[#ECEAE3] pt-4 text-sm">
              <div className="flex justify-between text-[#5F5B54]">
                <span>ยอดรวมสินค้า</span>
                <span className="font-mono tabular-nums">฿{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#5F5B54]">
                <span>ค่าจัดส่ง</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee > 0 ? `฿${deliveryFee.toFixed(2)}` : 'ฟรี'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#ECEAE3] pt-2 text-base font-semibold text-[#171614]">
                <span>ยอดที่ต้องชำระ</span>
                <span className="font-mono tabular-nums">
                  ฿{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {formError && (
              <p className="rounded-md border border-[#8A5A33]/35 bg-[#8A5A33]/5 px-3 py-2 text-xs text-[#6B4220]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1F4A3C] px-4 text-sm font-medium text-white hover:bg-[#16362B] disabled:opacity-60"
            >
              <QrCode className="h-4 w-4" />
              <span>
                {creating
                  ? 'กำลังสร้างรายการ...'
                  : 'สั่งซื้อและเปิด PromptPay QR Code'}
              </span>
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-dashed border-[#DFDDD5] bg-white px-6 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#171614]">
              ยังไม่มีสินค้าใหม่ในตะกร้า
            </p>
            <p className="mt-1 text-xs text-[#5F5B54]">
              เลือกสั่งเมนูกาแฟหรือเมล็ดกาแฟคั่วสดเพื่อเริ่มต้นคำสั่งซื้อใหม่
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('coffee')}
              className="h-10 cursor-pointer rounded-md bg-[#1F4A3C] px-4 text-xs font-medium text-white hover:bg-[#16362B] whitespace-nowrap"
            >
              ดูเมนูกาแฟ
            </button>
            <button
              type="button"
              onClick={() => onNavigate('beans')}
              className="h-10 cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#171614] hover:bg-[#ECEAE3] whitespace-nowrap"
            >
              ดูเมล็ดกาแฟ
            </button>
          </div>
        </div>
      )}

      {/* Orders Tracking List */}
      <div className="space-y-5">
        <h2 className="text-xl font-semibold text-[#171614]">
          รายการคำสั่งซื้อของคุณ
        </h2>

        {orders.length === 0 ? (
          <p className="rounded-lg bg-[#ECEAE3]/60 px-6 py-10 text-center text-sm text-[#5F5B54]">
            คุณยังไม่มีประวัติคำสั่งซื้อในระบบ
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const meta =
                ORDER_STATUS_META[order.status] ||
                ORDER_STATUS_META.pending_staff;
              const isAlertState =
                order.status === 'ready' || order.status === 'shipping';
              const showOrderNumber =
                order.status !== 'awaiting_payment' &&
                order.status !== 'awaiting_confirmation';

              return (
                <article
                  key={order.id}
                  className={`rounded-lg border bg-white p-6 ${
                    isAlertState ? 'border-[#1F4A3C]' : 'border-[#DFDDD5]'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#ECEAE3] pb-4 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5B54]">
                        <span className="font-mono font-semibold text-[#171614] tabular-nums">
                          {showOrderNumber
                            ? `หมายเลข ${order.orderNumber}`
                            : 'รอออกหมายเลขหลังยืนยันออร์เดอร์'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {order.fulfillmentType === 'pickup'
                            ? 'รับที่ร้าน'
                            : 'จัดส่งถึงที่'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(order.createdAt).toLocaleString('th-TH', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      <p className={`text-sm font-semibold ${meta.toneClass}`}>
                        {meta.label}
                      </p>
                      <p className="text-xs text-[#5F5B54]">
                        {meta.customerHint}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-mono text-lg font-medium tabular-nums text-[#171614]">
                        ฿{order.totalAmount.toFixed(2)}
                      </p>
                      {typeof order.surveyScore === 'number' && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#8A5A33]">
                          <Star className="h-3.5 w-3.5 fill-[#8A5A33]" />
                          <span className="tabular-nums">
                            ประเมินแล้ว {order.surveyScore}/10
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${idx}`}
                        className="flex items-center justify-between text-sm text-[#171614]"
                      >
                        <span>
                          {item.name}{' '}
                          <span className="text-xs text-[#5F5B54]">
                            ({item.option}) × {item.quantity}
                          </span>
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#5F5B54]">
                          ฿{item.unitPrice * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.fulfillmentType === 'delivery' && order.deliveryAddress && (
                    <p className="mt-3 text-xs text-[#5F5B54]">
                      ที่อยู่จัดส่ง: {order.deliveryAddress}
                      {order.deliveryPhone ? ` · โทร ${order.deliveryPhone}` : ''}
                    </p>
                  )}

                  {/* Workflow action buttons */}
                  <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-[#ECEAE3] pt-4">
                    {order.status === 'awaiting_payment' && (
                      <button
                        type="button"
                        onClick={() => onOpenQrModal(order)}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-4 text-xs font-medium text-white hover:bg-[#16362B]"
                      >
                        <QrCode className="h-4 w-4" />
                        <span>เปิด QR Code เพื่อชำระเงิน</span>
                      </button>
                    )}

                    {order.status === 'awaiting_confirmation' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenQrModal(order)}
                          className="h-10 cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#5F5B54] hover:bg-[#ECEAE3]"
                        >
                          ดู QR Code อีกครั้ง
                        </button>
                        <button
                          type="button"
                          onClick={() => onConfirmOrderToStaff(order)}
                          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-xs font-medium text-white hover:bg-[#16362B]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>ยืนยันออร์เดอร์และส่งให้พนักงาน</span>
                        </button>
                      </>
                    )}

                    {isAlertState && (
                      <button
                        type="button"
                        onClick={() => onConfirmReceived(order)}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-xs font-medium text-white hover:bg-[#16362B]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>ยืนยันรับสินค้าแล้ว</span>
                      </button>
                    )}

                    {order.status === 'completed' &&
                      typeof order.surveyScore !== 'number' && (
                        <button
                          type="button"
                          onClick={() => onOpenSurveyForOrder(order)}
                          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[#1F4A3C] bg-white px-4 text-xs font-medium text-[#1F4A3C] hover:bg-[#1F4A3C] hover:text-white"
                        >
                          <Star className="h-4 w-4" />
                          <span>ประเมินความพึงพอใจ (0–10)</span>
                        </button>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
