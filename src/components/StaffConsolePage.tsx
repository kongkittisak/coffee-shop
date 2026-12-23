import React from 'react';
import {
  Check,
  Copy,
  Bell,
  Truck,
  Coffee,
  Database,
  Star,
} from 'lucide-react';
import { ORDER_STATUS_META } from '../data/catalog';
import { playNewOrderStaffAlert, unlockAudio } from '../lib/sound';
import type { OrderRecord, SatisfactionSurvey } from '../types/coffee';

interface StaffConsolePageProps {
  orders: OrderRecord[];
  surveys: SatisfactionSurvey[];
  needsSchemaSetup: boolean;
  onAcceptOrder: (order: OrderRecord) => Promise<void>;
  onMarkReadyOrShipping: (order: OrderRecord) => Promise<void>;
}

const SQL_SETUP_SNIPPET = `create table if not exists public.orders (
  id text primary key,
  order_number text not null unique,
  customer_email text not null,
  customer_name text not null,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  delivery_address text,
  delivery_phone text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  delivery_fee numeric not null default 0,
  total_amount numeric not null default 0,
  status text not null,
  payment_confirmed_at timestamptz,
  order_confirmed_at timestamptz,
  accepted_at timestamptz,
  ready_at timestamptz,
  received_at timestamptz,
  survey_score integer check (survey_score between 0 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.satisfaction_surveys (
  id text primary key,
  order_id text not null references public.orders(id) on delete cascade,
  order_number text not null,
  customer_email text not null,
  customer_name text not null,
  score integer not null check (score between 0 and 10),
  comment text not null default '',
  fulfillment_type text not null,
  created_at timestamptz not null default now()
);

alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.satisfaction_surveys;`;

export function StaffConsolePage({
  orders,
  surveys,
  needsSchemaSetup,
  onAcceptOrder,
  onMarkReadyOrShipping,
}: StaffConsolePageProps) {
  const [filterTab, setFilterTab] = React.useState<'active' | 'all' | 'surveys'>(
    'active'
  );
  const [copiedSql, setCopiedSql] = React.useState(false);

  const staffVisibleOrders = orders.filter(
    (o) =>
      o.status !== 'awaiting_payment' && o.status !== 'awaiting_confirmation'
  );

  const activeOrders = staffVisibleOrders.filter((o) =>
    ['pending_staff', 'preparing', 'ready', 'shipping'].includes(o.status)
  );

  const displayOrders = filterTab === 'active' ? activeOrders : staffVisibleOrders;

  const avgScore =
    surveys.length > 0
      ? (surveys.reduce((sum, s) => sum + s.score, 0) / surveys.length).toFixed(1)
      : null;

  const scoreDistribution = React.useMemo(() => {
    const counts = Array.from({ length: 11 }, () => 0);
    surveys.forEach((s) => {
      if (s.score >= 0 && s.score <= 10) counts[s.score] += 1;
    });
    return counts;
  }, [surveys]);

  const maxCount = Math.max(1, ...scoreDistribution);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SETUP_SNIPPET);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#DFDDD5] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-[#5F5B54]">
            ระบบรับออร์เดอร์สำหรับบาริสต้าและทีมจัดส่ง
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#171614]">
            จัดการออร์เดอร์ &amp; ผลความพึงพอใจ
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playNewOrderStaffAlert();
          }}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#171614] hover:bg-[#ECEAE3] whitespace-nowrap shrink-0"
        >
          <Bell className="h-4 w-4" />
          <span>ทดสอบเสียงแจ้งเตือน</span>
        </button>
      </div>

      {/* Supabase schema notice if tables haven't been created yet */}
      {needsSchemaSetup && (
        <div className="rounded-lg border border-[#8A5A33]/35 bg-[#8A5A33]/5 p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5A33]" />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[#171614]">
                  ยังไม่พบตารางข้อมูลใน Supabase (orders / satisfaction_surveys)
                </h2>
                <p className="text-xs leading-relaxed text-[#5F5B54]">
                  ระบบกำลังซิงก์เหตุการณ์สดผ่าน Supabase Realtime Broadcast
                  ชั่วคราว กรุณารันคำสั่ง SQL ด้านล่าง (หรือไฟล์{' '}
                  <code className="font-mono">supabase_schema.sql</code>) ใน
                  Supabase SQL Editor เพื่อให้บันทึกข้อมูลถาวรครบถ้วน
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#8A5A33]/40 bg-white px-3 text-xs font-medium text-[#171614] hover:bg-[#ECEAE3] whitespace-nowrap shrink-0"
            >
              {copiedSql ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1F4A3C]" />
                  <span>คัดลอก SQL แล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>คัดลอกคำสั่ง SQL</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-[#DFDDD5] bg-white p-5">
          <p className="text-xs text-[#5F5B54]">รอพนักงานรับ</p>
          <p className="mt-1 font-display text-3xl font-medium tabular-nums text-[#171614]">
            {staffVisibleOrders.filter((o) => o.status === 'pending_staff').length}
          </p>
        </div>
        <div className="rounded-lg border border-[#DFDDD5] bg-white p-5">
          <p className="text-xs text-[#5F5B54]">กำลังผลิต / เตรียม</p>
          <p className="mt-1 font-display text-3xl font-medium tabular-nums text-[#1F4A3C]">
            {staffVisibleOrders.filter((o) => o.status === 'preparing').length}
          </p>
        </div>
        <div className="rounded-lg border border-[#DFDDD5] bg-white p-5">
          <p className="text-xs text-[#5F5B54]">พร้อมรับ / กำลังส่ง</p>
          <p className="mt-1 font-display text-3xl font-medium tabular-nums text-[#171614]">
            {
              staffVisibleOrders.filter(
                (o) => o.status === 'ready' || o.status === 'shipping'
              ).length
            }
          </p>
        </div>
        <div className="rounded-lg border border-[#DFDDD5] bg-white p-5">
          <p className="text-xs text-[#5F5B54]">คะแนนความพึงพอใจเฉลี่ย</p>
          <p className="mt-1 font-display text-3xl font-medium tabular-nums text-[#8A5A33]">
            {avgScore !== null ? `${avgScore} / 10` : '—'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ECEAE3] p-1 w-fit">
        <button
          type="button"
          onClick={() => setFilterTab('active')}
          className={`h-9 cursor-pointer rounded-md px-4 text-xs font-medium whitespace-nowrap ${
            filterTab === 'active'
              ? 'bg-white text-[#171614] shadow-xs'
              : 'text-[#5F5B54] hover:text-[#171614]'
          }`}
        >
          งานที่ต้องทำ ({activeOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterTab('all')}
          className={`h-9 cursor-pointer rounded-md px-4 text-xs font-medium whitespace-nowrap ${
            filterTab === 'all'
              ? 'bg-white text-[#171614] shadow-xs'
              : 'text-[#5F5B54] hover:text-[#171614]'
          }`}
        >
          ออร์เดอร์ทั้งหมด ({staffVisibleOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterTab('surveys')}
          className={`h-9 cursor-pointer rounded-md px-4 text-xs font-medium whitespace-nowrap ${
            filterTab === 'surveys'
              ? 'bg-white text-[#171614] shadow-xs'
              : 'text-[#5F5B54] hover:text-[#171614]'
          }`}
        >
          ผลประเมินความพึงพอใจ ({surveys.length})
        </button>
      </div>

      {/* Content */}
      {filterTab === 'surveys' ? (
        <div className="space-y-6">
          <div className="rounded-lg border border-[#DFDDD5] bg-white p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-base font-semibold text-[#171614]">
                  การกระจายคะแนนความพึงพอใจ (0–10)
                </h2>
                <p className="text-xs text-[#5F5B54]">
                  รวบรวมจากลูกค้าที่กดยืนยันรับสินค้าเรียบร้อยแล้ว
                </p>
              </div>
              <p className="font-mono text-sm tabular-nums text-[#171614]">
                ทั้งหมด {surveys.length} รายการ
              </p>
            </div>

            <div className="mt-6 grid grid-cols-11 gap-2 items-end h-32">
              {scoreDistribution.map((count, score) => {
                const heightPct = Math.round((count / maxCount) * 100);
                return (
                  <div
                    key={score}
                    className="flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[11px] tabular-nums text-[#5F5B54]">
                      {count > 0 ? count : ''}
                    </span>
                    <div className="w-full max-w-[32px] rounded-t-sm bg-[#ECEAE3] h-20 flex items-end overflow-hidden">
                      <div
                        className="w-full rounded-t-sm bg-[#1F4A3C] transition-all duration-300"
                        style={{ height: `${count > 0 ? Math.max(12, heightPct) : 0}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#171614]">
                      {score}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {surveys.length === 0 ? (
            <p className="rounded-lg bg-[#ECEAE3]/60 px-6 py-10 text-center text-sm text-[#5F5B54]">
              ยังไม่มีข้อมูลการประเมินความพึงพอใจจากลูกค้า
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {surveys.map((survey) => (
                <article
                  key={survey.id}
                  className="rounded-lg border border-[#DFDDD5] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#171614]">
                        {survey.orderNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5F5B54]">
                        {survey.customerName} ·{' '}
                        {survey.fulfillmentType === 'pickup'
                          ? 'รับที่ร้าน'
                          : 'จัดส่ง'}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 font-mono text-base font-semibold tabular-nums text-[#8A5A33]">
                      <Star className="h-4 w-4 fill-[#8A5A33]" />
                      <span>{survey.score}/10</span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#171614]">
                    {survey.comment || 'ไม่ได้ระบุข้อเสนอแนะเพิ่มเติม'}
                  </p>
                  <p className="mt-3 text-[11px] tabular-nums text-[#5F5B54]">
                    {new Date(survey.createdAt).toLocaleString('th-TH', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : displayOrders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#DFDDD5] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#171614]">
            ยังไม่มีออร์เดอร์ที่ยืนยันเข้ามาในคิวนี้
          </p>
          <p className="mt-1 text-xs text-[#5F5B54]">
            เมื่อลูกค้าชำระเงินผ่าน QR Code และกด “ยืนยันออร์เดอร์”
            หมายเลขคำสั่งซื้อจะปรากฏที่นี่ทันที
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayOrders.map((order) => {
            const meta =
              ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending_staff;
            const isPickup = order.fulfillmentType === 'pickup';

            return (
              <article
                key={order.id}
                className="rounded-lg border border-[#DFDDD5] bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#ECEAE3] pb-4 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5B54]">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#171614]">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isPickup ? 'รับที่ร้าน' : 'จัดส่งถึงที่'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={meta.toneClass}>{meta.label}</span>
                    </div>
                    <p className="text-sm font-medium text-[#171614]">
                      ผู้สั่ง: {order.customerName}{' '}
                      <span className="text-xs font-normal text-[#5F5B54]">
                        ({order.customerEmail})
                      </span>
                    </p>
                    {!isPickup && order.deliveryAddress && (
                      <p className="text-xs text-[#5F5B54]">
                        จัดส่ง: {order.deliveryAddress}
                        {order.deliveryPhone ? ` · โทร ${order.deliveryPhone}` : ''}
                      </p>
                    )}
                  </div>

                  <p className="font-mono text-lg font-medium tabular-nums text-[#171614]">
                    ฿{order.totalAmount.toFixed(2)}
                  </p>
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

                <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-[#ECEAE3] pt-4">
                  {order.status === 'pending_staff' && (
                    <button
                      type="button"
                      onClick={() => onAcceptOrder(order)}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-xs font-medium text-white hover:bg-[#16362B]"
                    >
                      <Coffee className="h-4 w-4" />
                      <span>รับออร์เดอร์และเริ่มผลิตสินค้า</span>
                    </button>
                  )}

                  {order.status === 'preparing' && (
                    <button
                      type="button"
                      onClick={() => onMarkReadyOrShipping(order)}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-xs font-medium text-white hover:bg-[#16362B]"
                    >
                      {isPickup ? (
                        <Bell className="h-4 w-4" />
                      ) : (
                        <Truck className="h-4 w-4" />
                      )}
                      <span>
                        {isPickup
                          ? 'ผลิตเสร็จแล้ว · ส่งเสียงเตือนผู้รับ'
                          : 'ผลิตเสร็จแล้ว · แจ้งเตือนและกำลังจัดส่ง'}
                      </span>
                    </button>
                  )}

                  {(order.status === 'ready' || order.status === 'shipping') && (
                    <span className="text-xs font-medium text-[#1F4A3C]">
                      ส่งเสียงแจ้งเตือนไปยังลูกค้าแล้ว · รอลูกค้ากดรับสินค้า
                    </span>
                  )}

                  {order.status === 'completed' && (
                    <span className="text-xs text-[#5F5B54]">
                      ลูกค้ายืนยันรับสินค้าแล้ว
                      {typeof order.surveyScore === 'number'
                        ? ` · คะแนน ${order.surveyScore}/10`
                        : ''}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
