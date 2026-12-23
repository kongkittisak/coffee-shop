import React from 'react';
import { User } from '@supabase/supabase-js';
import { ArrowRight, Star } from 'lucide-react';
import { ATMOSPHERE_CORNER_IMAGE, HERO_IMAGE } from '../data/catalog';
import type { AtmosphereReview, PageRoute } from '../types/coffee';

interface AtmospherePageProps {
  reviews: AtmosphereReview[];
  user: User | null;
  onNavigate: (route: PageRoute) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onAddReview: (review: Omit<AtmosphereReview, 'id' | 'createdAt'>) => Promise<void>;
  averageSatisfaction: number | null;
  totalSurveys: number;
}

function ImageWithFallback({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#ECEAE3] text-sm text-[#5F5B54] ${className}`}
      >
        <span>{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function AtmospherePage({
  reviews,
  user,
  onNavigate,
  onOpenAuth,
  onAddReview,
  averageSatisfaction,
  totalSurveys,
}: AtmospherePageProps) {
  const [showReviewForm, setShowReviewForm] = React.useState(false);
  const [authorName, setAuthorName] = React.useState('');
  const [authorRole, setAuthorRole] = React.useState('ลูกค้าประจำ');
  const [visitContext, setVisitContext] = React.useState('นั่งดื่มที่ร้าน');
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const avgReviewRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await onAddReview({
        authorName:
          authorName.trim() ||
          (user?.user_metadata?.full_name as string) ||
          user?.email?.split('@')[0] ||
          'ลูกค้าโรงคั่วบ้านไม้',
        authorRole: authorRole.trim() || 'ลูกค้าทั่วไป',
        visitContext,
        rating,
        comment: comment.trim(),
      });
      setAuthorName('');
      setComment('');
      setRating(5);
      setShowReviewForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Section 1: Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#5F5B54]">
                โรงคั่วขนาดเล็ก · ซอยอารีย์ · เปิดทุกวัน 07:30 – 18:00
              </p>
              <h1
                className="font-display font-medium leading-[1.15] tracking-tight text-[#171614]"
                style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)' }}
              >
                ความสงบในกลิ่นกาแฟคั่วสด และแสงเช้าที่พอดี
              </h1>
              <p className="max-w-md text-[15px] leading-[1.7] text-[#5F5B54]">
                โรงคั่วบ้านไม้ตั้งใจสร้างพื้นที่สำหรับพักใจ ท่ามกลางไม้สักแท้
                เคาน์เตอร์หินทราเวอร์ทีน และกลิ่นอาราบิก้าจากไร่บนดอยสูงของไทย
                คั่วสดใหม่สัปดาห์ละสองรอบเพื่อให้ทุกแก้วมีชีวิตชีวา
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('coffee')}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-sm font-medium text-white transition-colors hover:bg-[#16362B] whitespace-nowrap"
                  >
                    <span>เลือกสั่งเมนูกาแฟ</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('beans')}
                    className="inline-flex h-11 cursor-pointer items-center rounded-md border border-[#DFDDD5] bg-white px-5 text-sm font-medium text-[#171614] transition-colors hover:bg-[#ECEAE3] whitespace-nowrap"
                  >
                    ดูเมล็ดกาแฟ
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-sm font-medium text-white transition-colors hover:bg-[#16362B] whitespace-nowrap"
                  >
                    <span>สมัครด้วย Gmail เพื่อสั่งซื้อ</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="inline-flex h-11 cursor-pointer items-center rounded-md border border-[#DFDDD5] bg-white px-5 text-sm font-medium text-[#171614] transition-colors hover:bg-[#ECEAE3] whitespace-nowrap"
                  >
                    เข้าสู่ระบบ
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/9] h-full w-full overflow-hidden rounded-lg bg-[#ECEAE3] lg:aspect-auto lg:min-h-[380px]">
              <ImageWithFallback
                src={HERO_IMAGE}
                alt="บรรยากาศภายในร้านโรงคั่วบ้านไม้พร้อมเคาน์เตอร์ไม้สักและแสงแดดอ่อนยามเช้า"
                fallbackTitle="โรงคั่วบ้านไม้ — บรรยากาศร้าน"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width quiet metrics strip below hero */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#DFDDD5] py-6 sm:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-medium tabular-nums text-[#171614]">
              {avgReviewRating} / 5.0
            </p>
            <p className="mt-1 text-xs text-[#5F5B54]">คะแนนรีวิวบรรยากาศร้าน</p>
          </div>
          <div>
            <p className="font-display text-2xl font-medium tabular-nums text-[#171614]">
              {averageSatisfaction !== null
                ? `${averageSatisfaction.toFixed(1)} / 10`
                : 'รอการประเมิน'}
            </p>
            <p className="mt-1 text-xs text-[#5F5B54]">
              ความพึงพอใจหลังรับสินค้า{totalSurveys > 0 ? ` (${totalSurveys} รายการ)` : ''}
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-medium text-[#171614]">
              รับที่ร้าน · จัดส่ง
            </p>
            <p className="mt-1 text-xs text-[#5F5B54]">
              ชำระผ่าน PromptPay QR พร้อมแจ้งเตือนเสียงสด
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-medium text-[#171614]">
              คั่วทุกวันจันทร์ &amp; พฤหัส
            </p>
            <p className="mt-1 text-xs text-[#5F5B54]">
              เมล็ดอาราบิก้าไทยและแหล่งปลูกคัดสรร
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Atmosphere Spotlight */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#ECEAE3] lg:h-full">
              <ImageWithFallback
                src={ATMOSPHERE_CORNER_IMAGE}
                alt="มุมนั่งอ่านหนังสือริมหน้าต่างไม้พร้อมแก้วกาแฟดริปและแสงธรรมชาติ"
                fallbackTitle="มุมพักผ่อนริมหน้าต่าง"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
            <h2 className="text-2xl font-semibold tracking-tight text-[#171614] sm:text-3xl">
              มุมพักผ่อนที่ออกแบบให้เสียงเบาลง และเวลาเดินช้าลง
            </h2>
            <p className="text-[15px] leading-[1.75] text-[#5F5B54]">
              เราเว้นระยะระหว่างโต๊ะให้มากกว่ามาตรฐานเพื่อให้ทุกคนมีพื้นที่ส่วนตัว
              ไม่ว่าจะมานั่งทำงานช่วงเช้า อ่านหนังสือเงียบๆ หรือแวะมารับแก้วโปรดก่อนเดินทางต่อ
              ด้านหลังร้านมีโซนโรงคั่วกระจกใสที่คุณสามารถมองเห็นกระบวนการคั่วเมล็ดสดได้ทุกวัน
            </p>
            <div className="grid grid-cols-1 gap-4 border-t border-[#DFDDD5] pt-6 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[#171614]">
                  เคาน์เตอร์สกัดกาแฟ &amp; บาร์ดริป
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#5F5B54]">
                  พูดคุยเลือกโทนรสชาติและเมล็ดกาแฟกับบาริสต้าได้โดยตรงหน้าบาร์
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#171614]">
                  รับสินค้าทันใจด้วยระบบแจ้งเตือนเสียง
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#5F5B54]">
                  เมื่อสั่งผ่านระบบและยืนยันการชำระเงิน จะมีเสียงเตือนทันทีเมื่อกาแฟพร้อมรับหรือกำลังจัดส่ง
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Customer Atmosphere Reviews */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#DFDDD5] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#171614]">
              เสียงสะท้อนจากผู้มาเยือน
            </h2>
            <p className="mt-1 text-sm text-[#5F5B54]">
              รีวิวบรรยากาศร้านและประสบการณ์จริงจากลูกค้า
              · เปิดให้อ่านได้ทุกคนแม้ยังไม่ได้เข้าสู่ระบบ
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => setShowReviewForm((prev) => !prev)}
              className="h-10 cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#171614] transition-colors hover:bg-[#ECEAE3] whitespace-nowrap shrink-0"
            >
              {showReviewForm ? 'ยกเลิกการเขียนรีวิว' : 'เขียนรีวิวบรรยากาศร้าน'}
            </button>
          )}
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleSubmit}
            className="animate-gentle-rise mt-6 space-y-4 rounded-lg border border-[#DFDDD5] bg-white p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#171614]">
                  ชื่อที่แสดง
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="ชื่อของคุณ"
                  className="h-10 w-full rounded-md border border-[#DFDDD5] px-3 text-sm focus:border-[#1F4A3C] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#171614]">
                  อาชีพ / สถานะ
                </label>
                <input
                  type="text"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#DFDDD5] px-3 text-sm focus:border-[#1F4A3C] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#171614]">
                  ช่วงเวลาที่มา
                </label>
                <select
                  value={visitContext}
                  onChange={(e) => setVisitContext(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#DFDDD5] bg-white px-3 text-sm focus:border-[#1F4A3C] focus:outline-none"
                >
                  <option>นั่งดื่มที่ร้าน</option>
                  <option>ช่วงเช้า · นั่งทำงาน</option>
                  <option>รับที่ร้าน</option>
                  <option>สั่งเมล็ดกาแฟ · จัดส่ง</option>
                </select>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#171614]">
                คะแนนบรรยากาศร้าน
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`ให้คะแนน ${value} ดาว`}
                    className="cursor-pointer p-1"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        value <= rating
                          ? 'fill-[#8A5A33] text-[#8A5A33]'
                          : 'text-[#DFDDD5]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#171614]">
                ความรู้สึกเกี่ยวกับบรรยากาศร้าน
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="เล่าประสบการณ์ แสง มุมโปรด หรือกลิ่นกาแฟที่คุณประทับใจ..."
                className="w-full rounded-md border border-[#DFDDD5] px-3 py-2 text-sm focus:border-[#1F4A3C] focus:outline-none"
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="h-10 cursor-pointer rounded-md bg-[#1F4A3C] px-5 text-xs font-medium text-white hover:bg-[#16362B] disabled:opacity-60"
              >
                {submitting ? 'กำลังบันทึก...' : 'ส่งรีวิว'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-lg border border-[#DFDDD5] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#5F5B54]">
                  <span className="font-mono tabular-nums text-[#8A5A33]">
                    {review.rating}.0 / 5
                  </span>
                  <span>{review.visitContext}</span>
                </div>
                <p className="mt-4 text-[14.5px] leading-[1.7] text-[#171614]">
                  “{review.comment}”
                </p>
              </div>
              <div className="mt-6 border-t border-[#ECEAE3] pt-4">
                <p className="text-sm font-semibold text-[#171614]">
                  {review.authorName}
                </p>
                <p className="text-xs text-[#5F5B54]">{review.authorRole}</p>
              </div>
            </article>
          ))}
        </div>

        {!user && (
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-lg bg-[#ECEAE3] px-6 py-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-[#171614]">
                พร้อมสั่งกาแฟหรือเลือกเมล็ดคั่วสดกลับบ้านแล้วหรือยัง?
              </h3>
              <p className="mt-1 text-sm text-[#5F5B54]">
                ลงทะเบียนด้วย Gmail และยืนยันตัวตนทางอีเมลเพื่อเข้าชมเมนูกาแฟและเมล็ดกาแฟทั้งหมด
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-sm font-medium text-white hover:bg-[#16362B] whitespace-nowrap shrink-0"
            >
              <span>ลงทะเบียนด้วย Gmail</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
