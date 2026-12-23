import React from 'react';
import { X, Send } from 'lucide-react';
import type { OrderRecord } from '../types/coffee';

interface SatisfactionModalProps {
  order: OrderRecord | null;
  onClose: () => void;
  onSubmit: (order: OrderRecord, score: number, comment: string) => Promise<void>;
}

const SCORE_SCALE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function SatisfactionModal({
  order,
  onClose,
  onSubmit,
}: SatisfactionModalProps) {
  const [selectedScore, setSelectedScore] = React.useState<number>(10);
  const [comment, setComment] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    setSelectedScore(10);
    setComment('');
  }, [order]);

  if (!order) return null;

  const getLabel = (score: number) => {
    if (score >= 9) return 'ประทับใจมากที่สุด';
    if (score >= 7) return 'พึงพอใจมาก';
    if (score >= 5) return 'ปานกลาง';
    if (score >= 3) return 'ควรปรับปรุงบางจุด';
    return 'ไม่พึงพอใจอย่างยิ่ง';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(order, selectedScore, comment.trim());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="survey-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
    >
      <div className="animate-gentle-rise relative w-full max-w-lg rounded-xl border border-[#DFDDD5] bg-white p-6 sm:p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างประเมิน"
          className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#5F5B54] hover:bg-[#ECEAE3]"
        >
          <X className="h-4 w-4" />
        </button>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5 pr-8">
            <p className="font-mono text-xs text-[#5F5B54] tabular-nums">
              ออร์เดอร์ {order.orderNumber} ·{' '}
              {order.fulfillmentType === 'pickup' ? 'รับที่ร้าน' : 'จัดส่งถึงที่'}
            </p>
            <h2
              id="survey-modal-title"
              className="text-xl font-semibold text-[#171614]"
            >
              ประเมินความพึงพอใจของคุณ
            </h2>
            <p className="text-sm text-[#5F5B54]">
              ให้คะแนนตั้งแต่ 0 ถึง 10 โดย 10 คือพึงพอใจมากที่สุด
              เพื่อส่งให้ร้านค้านำไปพัฒนาบริการ
            </p>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
              {SCORE_SCALE.map((score) => {
                const isSelected = selectedScore === score;
                return (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setSelectedScore(score)}
                    className={`flex h-11 cursor-pointer items-center justify-center rounded-md border font-mono text-sm font-medium tabular-nums transition-colors ${
                      isSelected
                        ? 'border-[#1F4A3C] bg-[#1F4A3C] text-white'
                        : 'border-[#DFDDD5] bg-[#F6F5F1] text-[#171614] hover:border-[#1F4A3C]/60 hover:bg-[#ECEAE3]'
                    }`}
                  >
                    {score}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#5F5B54]">
              <span>0 = ไม่พึงพอใจ</span>
              <span className="font-medium text-[#1F4A3C]">
                คะแนนที่เลือก: {selectedScore}/10 ({getLabel(selectedScore)})
              </span>
              <span>10 = มากที่สุด</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="survey-comment"
              className="mb-1.5 block text-xs font-medium text-[#171614]"
            >
              ข้อเสนอแนะเพิ่มเติมถึงร้านค้า (ไม่บังคับ)
            </label>
            <textarea
              id="survey-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="รสชาติกาแฟ ความเร็วในการจัดเตรียม หรือบริการจัดส่ง..."
              className="w-full rounded-md border border-[#DFDDD5] px-3 py-2 text-sm focus:border-[#1F4A3C] focus:outline-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#5F5B54] hover:bg-[#ECEAE3]"
            >
              ไว้ทีหลัง
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-xs font-medium text-white hover:bg-[#16362B] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {submitting ? 'กำลังส่งผลประเมิน...' : 'ส่งผลความพึงพอใจให้ร้านค้า'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
