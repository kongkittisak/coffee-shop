import React from 'react';
import { X, MailCheck, ArrowRight } from 'lucide-react';
import { isGmailAddress, supabase } from '../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onSuccess: (email: string) => void;
}

export function AuthModal({
  isOpen,
  onClose,
  initialMode = 'login',
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = React.useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [pendingVerifyEmail, setPendingVerifyEmail] = React.useState<string | null>(
    null
  );
  const [resendCooldown, setResendCooldown] = React.useState(0);
  const [infoMsg, setInfoMsg] = React.useState('');

  React.useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setInfoMsg('');
    setPendingVerifyEmail(null);
  }, [initialMode, isOpen]);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!fullName.trim()) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุลของคุณ');
      return;
    }
    if (!isGmailAddress(normalizedEmail)) {
      setErrorMsg('ระบบกำหนดให้ลงทะเบียนด้วยบัญชี @gmail.com เท่านั้น');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          setErrorMsg('อีเมล Gmail นี้ถูกลงทะเบียนแล้ว กรุณาเข้าสู่ระบบ');
        } else {
          setErrorMsg(`ไม่สามารถลงทะเบียนได้: ${error.message}`);
        }
        return;
      }

      if (data.session) {
        onSuccess(normalizedEmail);
        onClose();
        return;
      }

      setPendingVerifyEmail(normalizedEmail);
      setResendCooldown(60);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!isGmailAddress(normalizedEmail)) {
      setErrorMsg('กรุณากรอกบัญชี @gmail.com ที่ลงทะเบียนไว้');
      return;
    }
    if (!password) {
      setErrorMsg('กรุณากรอกรหัสผ่าน');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        const lower = error.message.toLowerCase();
        if (lower.includes('email not confirmed')) {
          setPendingVerifyEmail(normalizedEmail);
          setErrorMsg(
            'บัญชีนี้ยังไม่ได้ยืนยันผ่าน Gmail กรุณาตรวจสอบกล่องจดหมายของคุณ'
          );
        } else if (lower.includes('invalid login credentials')) {
          setErrorMsg('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
        } else {
          setErrorMsg(`เข้าสู่ระบบไม่สำเร็จ: ${error.message}`);
        }
        return;
      }

      if (data.user) {
        onSuccess(data.user.email || normalizedEmail);
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerifyEmail || resendCooldown > 0) return;
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingVerifyEmail,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) {
        setErrorMsg(`ส่งอีเมลยืนยันซ้ำไม่สำเร็จ: ${error.message}`);
      } else {
        setInfoMsg('ส่งลิงก์ยืนยันตัวตนไปยัง Gmail ของคุณอีกครั้งแล้ว');
        setResendCooldown(60);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
    >
      <div className="animate-gentle-rise relative w-full max-w-md rounded-xl border border-[#DFDDD5] bg-white p-6 sm:p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
          className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#5F5B54] hover:bg-[#ECEAE3] hover:text-[#171614]"
        >
          <X className="h-4 w-4" />
        </button>

        {pendingVerifyEmail ? (
          <div className="space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#E9ECE8] text-[#1F4A3C]">
              <MailCheck className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h2
                id="auth-modal-title"
                className="text-xl font-semibold text-[#171614]"
              >
                กรุณายืนยันบัญชีผ่าน Gmail
              </h2>
              <p className="text-sm leading-relaxed text-[#5F5B54]">
                ระบบได้ส่งลิงก์ยืนยันตัวตนและรหัสผ่านไปยังอีเมล{' '}
                <span className="font-mono font-medium text-[#171614]">
                  {pendingVerifyEmail}
                </span>{' '}
                เรียบร้อยแล้ว กรุณาเปิดกล่องจดหมายเพื่อกดยืนยันก่อนเข้าสู่ระบบ
              </p>
            </div>

            {errorMsg && (
              <p className="rounded-md border border-[#8A5A33]/30 bg-[#8A5A33]/5 px-3 py-2 text-xs text-[#6B4220]">
                {errorMsg}
              </p>
            )}
            {infoMsg && (
              <p className="rounded-md border border-[#1F4A3C]/30 bg-[#1F4A3C]/5 px-3 py-2 text-xs text-[#1F4A3C]">
                {infoMsg}
              </p>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={loading || resendCooldown > 0}
                className="h-11 cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-sm font-medium text-[#171614] transition-colors hover:bg-[#ECEAE3] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resendCooldown > 0
                  ? `ส่งอีเมลยืนยันอีกครั้งได้ใน ${resendCooldown} วินาที`
                  : 'ส่งอีเมลยืนยันอีกครั้ง'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingVerifyEmail(null);
                  setMode('login');
                  setErrorMsg('');
                }}
                className="h-11 cursor-pointer rounded-md bg-[#1F4A3C] px-4 text-sm font-medium text-white transition-colors hover:bg-[#16362B]"
              >
                ยืนยันแล้ว กลับไปเข้าสู่ระบบ
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="space-y-1.5 pr-8">
              <h2
                id="auth-modal-title"
                className="text-xl font-semibold text-[#171614]"
              >
                {mode === 'login'
                  ? 'เข้าสู่ระบบลูกค้า'
                  : 'ลงทะเบียนด้วย Gmail'}
              </h2>
              <p className="text-sm text-[#5F5B54]">
                {mode === 'login'
                  ? 'เข้าสู่ระบบเพื่อดูเมนูกาแฟ เมล็ดกาแฟ และสั่งซื้อสินค้า'
                  : 'กรอก Gmail และตั้งรหัสผ่าน ระบบจะส่งการยืนยันไปยังกล่องจดหมาย'}
              </p>
            </div>

            {/* Segmented Mode Control */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-[#ECEAE3] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`h-9 cursor-pointer rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#5F5B54] hover:text-[#171614]'
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className={`h-9 cursor-pointer rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#171614] shadow-xs'
                    : 'text-[#5F5B54] hover:text-[#171614]'
                }`}
              >
                สมัครสมาชิกใหม่
              </button>
            </div>

            <form
              onSubmit={mode === 'login' ? handleLogin : handleRegister}
              className="mt-5 space-y-4"
            >
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-xs font-medium text-[#171614]"
                  >
                    ชื่อ-นามสกุล
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="เช่น สมชาย ใจดี"
                    className="h-11 w-full rounded-md border border-[#DFDDD5] bg-white px-3 text-sm text-[#171614] placeholder:text-[#969087] focus:border-[#1F4A3C] focus:outline-none"
                    required
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium text-[#171614]"
                >
                  บัญชี Gmail
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="h-11 w-full rounded-md border border-[#DFDDD5] bg-white px-3 text-sm text-[#171614] placeholder:text-[#969087] focus:border-[#1F4A3C] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-medium text-[#171614]"
                >
                  รหัสผ่าน
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  className="h-11 w-full rounded-md border border-[#DFDDD5] bg-white px-3 text-sm text-[#171614] placeholder:text-[#969087] focus:border-[#1F4A3C] focus:outline-none"
                  required
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1.5 block text-xs font-medium text-[#171614]"
                  >
                    ยืนยันรหัสผ่านอีกครั้ง
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านให้ตรงกัน"
                    className="h-11 w-full rounded-md border border-[#DFDDD5] bg-white px-3 text-sm text-[#171614] placeholder:text-[#969087] focus:border-[#1F4A3C] focus:outline-none"
                    required
                  />
                </div>
              )}

              {errorMsg && (
                <p className="rounded-md border border-[#8A5A33]/35 bg-[#8A5A33]/5 px-3 py-2 text-xs leading-relaxed text-[#6B4220]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1F4A3C] px-4 text-sm font-medium text-white transition-colors hover:bg-[#16362B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {loading
                    ? 'กำลังดำเนินการ...'
                    : mode === 'login'
                    ? 'เข้าสู่ระบบ'
                    : 'ลงทะเบียนและส่งยืนยัน Gmail'}
                </span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
