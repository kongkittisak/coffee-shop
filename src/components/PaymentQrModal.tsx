import React from 'react';
import { X, CheckCircle2, QrCode } from 'lucide-react';
import { generatePromptPayQrDataUrl } from '../lib/promptpay';
import { PROMPTPAY_ID, SHOP_PROMPTPAY_NAME } from '../lib/supabase';
import type { OrderRecord } from '../types/coffee';

interface PaymentQrModalProps {
  order: OrderRecord | null;
  onClose: () => void;
  onMarkPaidAndReturn: (order: OrderRecord) => Promise<void>;
}

export function PaymentQrModal({
  order,
  onClose,
  onMarkPaidAndReturn,
}: PaymentQrModalProps) {
  const [qrUrl, setQrUrl] = React.useState<string>('');
  const [loadingQr, setLoadingQr] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);

  React.useEffect(() => {
    if (!order) {
      setQrUrl('');
      return;
    }
    let cancelled = false;
    setLoadingQr(true);
    generatePromptPayQrDataUrl(PROMPTPAY_ID, order.totalAmount)
      .then((url) => {
        if (!cancelled) setQrUrl(url);
      })
      .finally(() => {
        if (!cancelled) setLoadingQr(false);
      });
    return () => {
      cancelled = true;
    };
  }, [order]);

  if (!order) return null;

  const handleConfirmPaid = async () => {
    setConfirming(true);
    try {
      await onMarkPaidAndReturn(order);
    } finally {
      setConfirming(false);
    }
  };

  const formattedPhone = PROMPTPAY_ID.replace(
    /(\d{3})(\d{3})(\d{4})/,
    '$1-$2-$3'
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
    >
      <div className="animate-gentle-rise relative w-full max-w-md rounded-xl border border-[#DFDDD5] bg-white p-6 sm:p-7 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างชำระเงิน"
          className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#5F5B54] hover:bg-[#ECEAE3]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1 pr-8">
          <p className="text-xs text-[#5F5B54]">
            PromptPay QR Code ·{' '}
            {order.fulfillmentType === 'pickup' ? 'รับที่ร้าน' : 'จัดส่งถึงที่'}
          </p>
          <h2
            id="qr-modal-title"
            className="text-xl font-semibold text-[#171614]"
          >
            สแกนเพื่อชำระเงินทันที
          </h2>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-lg border border-[#DFDDD5] bg-[#F6F5F1] p-5">
          <div className="flex h-56 w-56 items-center justify-center rounded-lg bg-white p-3">
            {loadingQr || !qrUrl ? (
              <div className="flex flex-col items-center gap-2 text-xs text-[#5F5B54]">
                <QrCode className="h-8 w-8 text-[#DFDDD5]" />
                <span>กำลังสร้าง QR Code...</span>
              </div>
            ) : (
              <img
                src={qrUrl}
                alt={`PromptPay QR Code ยอดชำระ ${order.totalAmount} บาท`}
                className="h-full w-full object-contain"
              />
            )}
          </div>

          <div className="mt-4 w-full space-y-1 border-t border-[#DFDDD5] pt-3 text-center">
            <p className="text-xs text-[#5F5B54]">{SHOP_PROMPTPAY_NAME}</p>
            <p className="font-mono text-xs text-[#5F5B54] tabular-nums">
              พร้อมเพย์: {formattedPhone}
            </p>
            <p className="pt-1 font-display text-3xl font-medium tabular-nums text-[#171614]">
              ฿{order.totalAmount.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#5F5B54]">
          <p>
            1. สแกน QR Code ด้านบนผ่านแอปธนาคารเพื่อโอนยอดเงินให้ตรงตามรายการ
          </p>
          <p>
            2. เมื่อชำระเงินเรียบร้อยแล้ว กดปุ่มด้านล่างเพื่อกลับไปหน้าเมนูคำสั่งซื้อและกด
            “ยืนยันออร์เดอร์” เพื่อรับหมายเลขคิวส่งให้พนักงาน
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleConfirmPaid}
            disabled={confirming}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1F4A3C] px-4 text-sm font-medium text-white transition-colors hover:bg-[#16362B] disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {confirming
                ? 'กำลังอัปเดตสถานะ...'
                : 'ชำระเงินแล้ว กลับไปยืนยันออร์เดอร์'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-10 w-full cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#5F5B54] hover:bg-[#ECEAE3]"
          >
            ไว้ชำระภายหลัง
          </button>
        </div>
      </div>
    </div>
  );
}
