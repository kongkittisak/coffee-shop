import { Lock, ArrowRight } from 'lucide-react';

interface MenuGateNoticeProps {
  sectionName: string;
  onOpenAuth: () => void;
  onBackToReviews: () => void;
}

export function MenuGateNotice({
  sectionName,
  onOpenAuth,
  onBackToReviews,
}: MenuGateNoticeProps) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-xl border border-[#DFDDD5] bg-white px-6 py-12 sm:px-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#ECEAE3] text-[#1F4A3C]">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-[#171614]">
          เข้าสู่ระบบเพื่อเข้าชม{sectionName}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5F5B54]">
          สำหรับผู้เยี่ยมชมทั่วไปสามารถอ่านรีวิวบรรยากาศร้านได้ทันที
          หากต้องการดูรายการ{sectionName}และสั่งซื้อสินค้า กรุณาลงทะเบียนและยืนยันบัญชีผ่าน
          Gmail ก่อนเข้าสู่ระบบ
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1F4A3C] px-6 text-sm font-medium text-white transition-colors hover:bg-[#16362B] whitespace-nowrap sm:w-auto"
          >
            <span>เข้าสู่ระบบ / สมัครด้วย Gmail</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onBackToReviews}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-md border border-[#DFDDD5] bg-white px-6 text-sm font-medium text-[#171614] transition-colors hover:bg-[#ECEAE3] whitespace-nowrap sm:w-auto"
          >
            กลับไปหน้ารีวิวร้าน
          </button>
        </div>
      </div>
    </section>
  );
}
