import React from 'react';
import { User } from '@supabase/supabase-js';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../types/coffee';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  user: User | null;
  cartCount: number;
  activeOrderCount: number;
  staffPendingCount: number;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: PageRoute; label: string }> = [
  { id: 'reviews', label: 'บรรยากาศร้าน' },
  { id: 'coffee', label: 'เมนูกาแฟ' },
  { id: 'beans', label: 'เมล็ดกาแฟ' },
  { id: 'orders', label: 'คำสั่งซื้อ' },
  { id: 'staff', label: 'พนักงาน' },
];

export function Navbar({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  activeOrderCount,
  staffPendingCount,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DFDDD5] bg-[#F6F5F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('reviews')}
          className="cursor-pointer font-display text-xl font-semibold tracking-tight text-[#171614] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4A3C]"
        >
          โรงคั่วบ้านไม้
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.id;
            const countHint =
              item.id === 'orders' && (activeOrderCount > 0 || cartCount > 0)
                ? activeOrderCount + cartCount
                : item.id === 'staff' && staffPendingCount > 0
                ? staffPendingCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative cursor-pointer py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4A3C] ${
                  isActive
                    ? 'text-[#171614] font-semibold'
                    : 'text-[#5F5B54] hover:text-[#171614]'
                }`}
              >
                {item.label}
                {countHint > 0 && (
                  <span className="ml-1 font-mono text-xs tabular-nums text-[#1F4A3C]">
                    ({countHint})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[19px] left-0 h-[2px] bg-[#1F4A3C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={user.email || ''}
              className="cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 py-2 text-xs font-medium text-[#171614] transition-colors hover:bg-[#ECEAE3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4A3C]"
            >
              ออกจากระบบ
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="cursor-pointer rounded-md bg-[#1F4A3C] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#16362B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4A3C]"
            >
              เข้าสู่ระบบ
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="เปิดเมนูนำทาง"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#171614] hover:bg-[#ECEAE3] md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#DFDDD5] bg-[#F6F5F1] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex h-11 cursor-pointer items-center justify-between rounded-md px-3 text-left text-sm ${
                    isActive
                      ? 'bg-[#ECEAE3] font-semibold text-[#171614]'
                      : 'text-[#5F5B54] hover:bg-[#ECEAE3]/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'orders' && activeOrderCount + cartCount > 0 && (
                    <span className="font-mono text-xs tabular-nums text-[#1F4A3C]">
                      {activeOrderCount + cartCount}
                    </span>
                  )}
                  {item.id === 'staff' && staffPendingCount > 0 && (
                    <span className="font-mono text-xs tabular-nums text-[#1F4A3C]">
                      {staffPendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-[#DFDDD5] pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-xs text-[#5F5B54]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="h-10 cursor-pointer rounded-md border border-[#DFDDD5] bg-white px-4 text-xs font-medium text-[#171614] whitespace-nowrap shrink-0"
                >
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="h-11 w-full cursor-pointer rounded-md bg-[#1F4A3C] text-sm font-medium text-white"
              >
                เข้าสู่ระบบด้วย Gmail
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
