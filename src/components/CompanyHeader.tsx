import React from 'react';
import { Home, Search, ShieldCheck, Users, X } from 'lucide-react';
import { ADMIN_PASSCODE } from '../types/employee';

export type PageView = 'home' | 'employees';

interface CompanyHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onActivateAdmin: () => void;
  onExitAdmin: () => void;
  isAdminMode: boolean;
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
}

export function CompanyHeader({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onActivateAdmin,
  onExitAdmin,
  isAdminMode,
  currentPage,
  onNavigate,
}: CompanyHeaderProps) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.trim() === ADMIN_PASSCODE) {
      onActivateAdmin();
      return;
    }
    onSearchChange(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() === ADMIN_PASSCODE) {
      onActivateAdmin();
      return;
    }
    onSearchSubmit(searchQuery);
  };

  return (
    <header className="bg-[#0B0F17] text-[#FAF8F5] border-b border-[#C9A45C]/30">
      {/* 1. 맨 위: 검색창 */}
      <div className="bg-[#070A10] border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2">
            <label htmlFor="top-search-input" className="sr-only">
              검색
            </label>
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="top-search-input"
                type="text"
                value={searchQuery}
                onChange={handleInputChange}
                placeholder="직원 이름 또는 직급 검색..."
                className="w-full h-10 pl-10 pr-9 bg-[#131924] border border-white/15 rounded-lg text-sm text-[#FAF8F5] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30 focus:border-[#C9A45C] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-10 px-4 bg-[#C9A45C] text-[#0B0F17] text-sm font-semibold rounded-lg hover:bg-[#D6B572] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C27D] whitespace-nowrap shrink-0 transition-colors"
            >
              검색
            </button>
          </form>

          {isAdminMode && (
            <button
              type="button"
              onClick={onExitAdmin}
              className="h-10 px-3.5 bg-[#1B160C] border border-[#C9A45C]/60 text-[#E2C27D] text-xs font-semibold rounded-lg hover:bg-[#2A2212] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#C9A45C]" aria-hidden="true" />
              <span>어드민 모드 종료</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. 그 아래: 왼쪽 BJ응애닉스 김나윤 회장님 + 아래 회사원 버튼 / 오른쪽 힘들땐 한잔! */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          {/* 왼쪽: 회사 이름 & 회장님 + 회사 이름 아래 회사원 버튼 */}
          <div className="flex flex-col items-start">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] rounded-md"
            >
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAF8F5] group-hover:text-[#E2C27D] transition-colors">
                BJ응애닉스{' '}
                <span className="text-[#E2C27D] font-medium">김나윤 회장님</span>
              </h1>
            </button>

            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('employees')}
                className={`h-10 px-4 text-sm font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] ${
                  currentPage === 'employees'
                    ? 'bg-[#C9A45C] text-[#0B0F17]'
                    : 'bg-white/5 text-[#FAF8F5] border border-white/20 hover:border-[#C9A45C]/60 hover:bg-white/10'
                }`}
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>회사원</span>
              </button>

              {currentPage === 'employees' && (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="h-10 px-3.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
                >
                  <Home className="w-4 h-4" aria-hidden="true" />
                  <span>메인</span>
                </button>
              )}
            </div>
          </div>

          {/* 오른쪽: 힘들땐 한잔! */}
          <div className="sm:text-right self-start sm:self-center">
            <p className="font-editorial text-xl sm:text-2xl font-semibold tracking-wide text-[#E2C27D]">
              힘들땐 한잔!
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
