import { ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { getEmployeeTextClasses, type Employee } from '../types/employee';
import type { PageView } from './CompanyHeader';

interface HomeOverviewProps {
  employees: Employee[];
  loading: boolean;
  isAdminMode: boolean;
  onNavigate: (page: PageView) => void;
}

export function HomeOverview({
  employees,
  loading,
  isAdminMode,
  onNavigate,
}: HomeOverviewProps) {
  const rankCounts = employees.reduce<Record<string, number>>((acc, emp) => {
    acc[emp.rank] = (acc[emp.rank] || 0) + 1;
    return acc;
  }, {});

  const topRanks = Object.entries(rankCounts).slice(0, 4);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {isAdminMode && (
        <section
          aria-label="어드민 모드 안내"
          className="bg-[#FDFBF5] border border-[#C9A45C]/50 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#8A6A28] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-[#111827]">어드민 모드가 활성화되었습니다</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                회사원 페이지에서 직원 추가, 이름·직급 변경 및 서식 스타일 지정을 관리할 수 있습니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('employees')}
            className="h-10 px-4 bg-[#0B0F17] text-[#E2C27D] text-sm font-semibold rounded-lg hover:bg-[#171E2C] inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>회사원 관리로 이동</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Executive Company Overview */}
      <section className="bg-white border border-[#E5E2DA] rounded-xl p-7 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#8A6A28]">
              EXECUTIVE DIRECTORY
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight text-balance">
              BJ응애닉스 임직원 안내 포털
            </h2>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              김나윤 회장님의 비전 아래 함께하는 BJ응애닉스 임직원의 이름과 직급 정보를 실시간으로 확인하실 수 있습니다.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('employees')}
                className="h-11 px-5 bg-[#0B0F17] text-[#FAF8F5] text-sm font-semibold rounded-lg hover:bg-[#1A2233] inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <Users className="w-4 h-4 text-[#E2C27D]" aria-hidden="true" />
                <span>회사원 페이지 바로가기</span>
                <ArrowRight className="w-4 h-4 text-[#E2C27D]" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#E5E2DA] pt-6 lg:pt-0 lg:pl-8 space-y-5">
            <div>
              <span className="text-xs font-medium text-slate-500">전체 등록 임직원</span>
              <div className="mt-1 flex items-baseline gap-2">
                {loading ? (
                  <div className="h-9 w-20 bg-slate-100 rounded animate-pulse" />
                ) : (
                  <span className="text-3xl font-bold text-[#111827] font-mono-tabular">
                    {employees.length}
                  </span>
                )}
                <span className="text-sm text-slate-600">명</span>
              </div>
            </div>

            <div className="border-t border-[#EFECE4] pt-4">
              <span className="text-xs font-medium text-slate-500">직급별 구성 현황</span>
              {loading ? (
                <div className="mt-3 space-y-2">
                  <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
                  <div className="h-4 w-1/2 bg-slate-100 rounded animate-pulse" />
                </div>
              ) : topRanks.length > 0 ? (
                <dl className="mt-3 space-y-2">
                  {topRanks.map(([rank, count]) => (
                    <div key={rank} className="flex items-center justify-between text-sm">
                      <dt className="text-slate-700 font-medium">{rank}</dt>
                      <dd className="text-[#111827] font-mono-tabular font-semibold">{count}명</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  아직 등록된 임직원이 없습니다.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Preview of employees if available */}
      {!loading && employees.length > 0 && (
        <section className="bg-white border border-[#E5E2DA] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E2DA] flex items-center justify-between gap-4">
            <h3 className="font-editorial text-base font-semibold text-[#111827]">임직원 주요 명단</h3>
            <button
              type="button"
              onClick={() => onNavigate('employees')}
              className="text-sm font-semibold text-[#8A6A28] hover:underline whitespace-nowrap shrink-0"
            >
              전체 보기
            </button>
          </div>
          <div className="divide-y divide-[#EFECE4]">
            {employees.slice(0, 5).map((emp, index) => {
              const styleClasses = getEmployeeTextClasses(emp);
              return (
                <div
                  key={emp.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="text-xs font-mono-tabular text-slate-400 w-6 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className={`text-sm truncate ${styleClasses}`}>{emp.name}</span>
                  </div>
                  <span className={`text-sm whitespace-nowrap shrink-0 ${styleClasses}`}>
                    {emp.rank}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
