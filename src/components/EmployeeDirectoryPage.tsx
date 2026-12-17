import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Bold,
  Check,
  Database,
  Italic,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Strikethrough,
  Trash2,
  Underline,
  UserPlus,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ADMIN_EMAIL,
  DEFAULT_EMPLOYEE_STYLE,
  getEmployeeTextClasses,
  INITIAL_SAMPLE_EMPLOYEES,
  NAME_MAX_LENGTH,
  PRESET_RANKS,
  RANK_MAX_LENGTH,
  TEXT_COLOR_OPTIONS,
  type Employee,
  type EmployeeTextColor,
  type EmployeeTextStyle,
} from '../types/employee';

interface EmployeeDirectoryPageProps {
  employees: Employee[];
  loading: boolean;
  searchQuery: string;
  isAdminMode: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onError: (error: Error) => void;
}

interface StyleToolbarProps {
  styleValue: EmployeeTextStyle;
  disabled?: boolean;
  onChange: (next: EmployeeTextStyle) => void;
  compact?: boolean;
}

function StyleToolbar({
  styleValue,
  disabled = false,
  onChange,
  compact = false,
}: StyleToolbarProps) {
  const btnSize = compact ? 'h-7 w-7' : 'h-8 w-8';
  const colorSize = compact ? 'w-4 h-4' : 'w-4.5 h-4.5';

  const toggleKey = (key: 'isBold' | 'isItalic' | 'isUnderline' | 'isStrike') => {
    onChange({ ...styleValue, [key]: !styleValue[key] });
  };

  const setColor = (color: EmployeeTextColor) => {
    onChange({ ...styleValue, textColor: color });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="inline-flex items-center border border-[#DDD8CE] rounded-lg bg-[#FAF9F6] p-0.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => toggleKey('isBold')}
          title="진하게"
          aria-label="진하게"
          aria-pressed={styleValue.isBold}
          className={`${btnSize} inline-flex items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
            styleValue.isBold
              ? 'bg-[#0B0F17] text-[#E2C27D]'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => toggleKey('isItalic')}
          title="기울임"
          aria-label="기울임"
          aria-pressed={styleValue.isItalic}
          className={`${btnSize} inline-flex items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
            styleValue.isItalic
              ? 'bg-[#0B0F17] text-[#E2C27D]'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => toggleKey('isUnderline')}
          title="밑줄"
          aria-label="밑줄"
          aria-pressed={styleValue.isUnderline}
          className={`${btnSize} inline-flex items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
            styleValue.isUnderline
              ? 'bg-[#0B0F17] text-[#E2C27D]'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => toggleKey('isStrike')}
          title="취소선"
          aria-label="취소선"
          aria-pressed={styleValue.isStrike}
          className={`${btnSize} inline-flex items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
            styleValue.isStrike
              ? 'bg-[#0B0F17] text-[#E2C27D]'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        className="inline-flex items-center gap-1.5 border border-[#DDD8CE] rounded-lg bg-[#FAF9F6] px-2 py-1"
        role="group"
        aria-label="글자 색상"
      >
        {TEXT_COLOR_OPTIONS.map((opt) => {
          const active = styleValue.textColor === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() => setColor(opt.value)}
              title={opt.label}
              aria-label={`글자 색상: ${opt.label}`}
              aria-pressed={active}
              className={`${colorSize} rounded-full ${opt.swatchClass} transition-transform disabled:opacity-40 ${
                active ? 'ring-2 ring-offset-1 ring-[#C9A45C] scale-110' : 'opacity-75 hover:opacity-100'
              }`}
            />
          );
        })}
      </div>

      {(styleValue.isBold ||
        styleValue.isItalic ||
        styleValue.isUnderline ||
        styleValue.isStrike ||
        styleValue.textColor !== 'default') && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange({ ...DEFAULT_EMPLOYEE_STYLE })}
          title="서식 초기화"
          aria-label="서식 초기화"
          className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 rounded-md hover:bg-slate-100 transition-colors disabled:opacity-40"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span className="hidden sm:inline">초기화</span>
        </button>
      )}
    </div>
  );
}

export function EmployeeDirectoryPage({
  employees,
  loading,
  searchQuery,
  isAdminMode,
  user,
  isAuthorizedAdmin,
  authReady,
  onSignIn,
  onSignOut,
  onError,
}: EmployeeDirectoryPageProps) {
  const [selectedRankFilter, setSelectedRankFilter] = useState<string>('전체');

  // Admin add employee form state
  const [newName, setNewName] = useState('');
  const [newRankPreset, setNewRankPreset] = useState<string>('사원');
  const [newCustomRank, setNewCustomRank] = useState('');
  const [newStyle, setNewStyle] = useState<EmployeeTextStyle>({ ...DEFAULT_EMPLOYEE_STYLE });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Admin inline editing state
  const [editingNameId, setEditingNameId] = useState<string | null>(null);
  const [editingNameValue, setEditingNameValue] = useState('');
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);
  const [editingCustomRankValue, setEditingCustomRankValue] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const uniqueRanks = useMemo(() => {
    const seen = new Set<string>();
    employees.forEach((emp) => {
      if (emp.rank) seen.add(emp.rank);
    });
    return ['전체', ...Array.from(seen)];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesRank = selectedRankFilter === '전체' || emp.rank === selectedRankFilter;
      const matchesQuery =
        !q || emp.name.toLowerCase().includes(q) || emp.rank.toLowerCase().includes(q);
      return matchesRank && matchesQuery;
    });
  }, [employees, searchQuery, selectedRankFilter]);

  const markSaved = (employeeId: string) => {
    setSavedId(employeeId);
    setTimeout(() => {
      setSavedId((prev) => (prev === employeeId ? null : prev));
    }, 1800);
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = newName.trim();
    const resolvedRank = (newRankPreset === '__custom__' ? newCustomRank : newRankPreset).trim();

    if (!trimmedName || trimmedName.length > NAME_MAX_LENGTH) {
      setFormError(`이름은 1~${NAME_MAX_LENGTH}자 이내로 입력해 주세요.`);
      return;
    }
    if (!resolvedRank || resolvedRank.length > RANK_MAX_LENGTH) {
      setFormError(`직급은 1~${RANK_MAX_LENGTH}자 이내로 입력해 주세요.`);
      return;
    }
    if (!isAuthorizedAdmin) {
      setFormError('Firebase 저장을 위해 관리자 계정으로 로그인해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'employees'), {
        name: trimmedName,
        rank: resolvedRank,
        isPublic: true,
        isBold: newStyle.isBold,
        isItalic: newStyle.isItalic,
        isUnderline: newStyle.isUnderline,
        isStrike: newStyle.isStrike,
        textColor: newStyle.textColor,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewName('');
      setNewCustomRank('');
      setNewRankPreset('사원');
      setNewStyle({ ...DEFAULT_EMPLOYEE_STYLE });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'employees');
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateName = async (employeeId: string, nextName: string) => {
    const trimmedName = nextName.trim();
    if (!trimmedName || trimmedName.length > NAME_MAX_LENGTH) {
      setFormError(`이름은 1~${NAME_MAX_LENGTH}자 이내여야 합니다.`);
      return;
    }
    if (!isAuthorizedAdmin) return;

    setSavingId(employeeId);
    setFormError(null);
    try {
      await updateDoc(doc(db, 'employees', employeeId), {
        name: trimmedName,
        updatedAt: serverTimestamp(),
      });
      setEditingNameId(null);
      setEditingNameValue('');
      markSaved(employeeId);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `employees/${employeeId}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateRank = async (employeeId: string, nextRank: string) => {
    const trimmedRank = nextRank.trim();
    if (!trimmedRank || trimmedRank.length > RANK_MAX_LENGTH) {
      setFormError(`직급은 1~${RANK_MAX_LENGTH}자 이내여야 합니다.`);
      return;
    }
    if (!isAuthorizedAdmin) {
      setFormError('직급 변경을 위해 관리자 Google 로그인을 진행해 주세요.');
      return;
    }

    setSavingId(employeeId);
    setFormError(null);
    try {
      await updateDoc(doc(db, 'employees', employeeId), {
        rank: trimmedRank,
        updatedAt: serverTimestamp(),
      });
      setEditingCustomId(null);
      setEditingCustomRankValue('');
      markSaved(employeeId);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `employees/${employeeId}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateStyle = async (employeeId: string, nextStyle: EmployeeTextStyle) => {
    if (!isAuthorizedAdmin) {
      setFormError('서식 변경을 위해 관리자 Google 로그인을 진행해 주세요.');
      return;
    }

    setSavingId(employeeId);
    setFormError(null);
    try {
      await updateDoc(doc(db, 'employees', employeeId), {
        isBold: nextStyle.isBold,
        isItalic: nextStyle.isItalic,
        isUnderline: nextStyle.isUnderline,
        isStrike: nextStyle.isStrike,
        textColor: nextStyle.textColor,
        updatedAt: serverTimestamp(),
      });
      markSaved(employeeId);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `employees/${employeeId}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    if (!isAuthorizedAdmin) return;
    setSavingId(employeeId);
    try {
      await deleteDoc(doc(db, 'employees', employeeId));
      setConfirmDeleteId(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `employees/${employeeId}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSeedSamples = async () => {
    if (!isAuthorizedAdmin || employees.length > 0) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      INITIAL_SAMPLE_EMPLOYEES.forEach((item) => {
        const ref = doc(collection(db, 'employees'));
        batch.set(ref, {
          name: item.name,
          rank: item.rank,
          isPublic: true,
          isBold: Boolean(item.isBold),
          isItalic: false,
          isUnderline: false,
          isStrike: false,
          textColor: item.textColor ?? 'default',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'employees');
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSeeding(false);
    }
  };

  const resolvedPreviewRank =
    (newRankPreset === '__custom__' ? newCustomRank : newRankPreset).trim() || '사원';
  const previewStyleClasses = getEmployeeTextClasses(newStyle);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Title & Count */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] pb-5">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#8A6A28] mb-1">
            DIRECTORY
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#111827] tracking-tight">
            회사원 명단
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            BJ응애닉스 임직원의 이름과 직급 정보입니다.
          </p>
        </div>
        <div className="text-sm text-slate-600 font-mono-tabular whitespace-nowrap shrink-0">
          총 <span className="font-bold text-[#111827]">{filteredEmployees.length}</span>명
          {searchQuery.trim() && (
            <span>
              {' '}
              · 검색어: <span className="font-semibold text-[#111827]">{searchQuery}</span>
            </span>
          )}
        </div>
      </div>

      {/* Admin Mode Controls */}
      {isAdminMode && (
        <section
          aria-label="어드민 관리 패널"
          className="bg-white border border-[#C9A45C]/60 rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFECE4]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#8A6A28] shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-editorial text-base font-semibold text-[#111827]">
                  어드민 모드
                </h3>
                <p className="text-xs text-slate-600">
                  회사원 추가, 이름·직급 수정 및 텍스트 서식 변경이 Firebase에 실시간 동기화됩니다.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {!authReady ? (
                <span className="text-xs text-slate-500">인증 확인 중...</span>
              ) : !user ? (
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="h-9 px-4 bg-[#0B0F17] text-[#E2C27D] text-xs font-semibold rounded-lg hover:bg-[#1A2233] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Google 관리자 로그인</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 truncate max-w-[200px]">
                    {user.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="h-9 px-3 bg-[#F7F6F2] border border-[#E5E2DA] text-slate-700 text-xs font-medium rounded-lg hover:bg-[#EFECE4] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>로그아웃</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {authReady && !user && (
            <div className="bg-[#FDFBF5] border border-[#C9A45C]/40 rounded-lg p-3.5 text-sm text-[#111827] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>
                Firebase 데이터베이스에 변경사항을 저장하려면 Google 관리자 로그인이 필요합니다.
              </span>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="h-9 px-3.5 bg-[#0B0F17] text-[#E2C27D] text-xs font-semibold rounded-lg hover:bg-[#1A2233] whitespace-nowrap shrink-0 transition-colors"
              >
                지금 로그인하기
              </button>
            </div>
          )}

          {authReady && user && !isAuthorizedAdmin && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3.5 text-sm text-red-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>
                현재 계정({user.email})은 관리자 권한이 없습니다. 관리자 계정({ADMIN_EMAIL})으로 로그인해 주세요.
              </span>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="h-9 px-3.5 bg-red-800 text-white text-xs font-semibold rounded-lg hover:bg-red-700 whitespace-nowrap shrink-0 transition-colors"
              >
                계정 전환
              </button>
            </div>
          )}

          {/* Add Employee Form */}
          <form onSubmit={handleAddEmployee} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <UserPlus className="w-4 h-4 text-[#8A6A28]" aria-hidden="true" />
              <span>새 회사원 추가</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <label
                  htmlFor="new-employee-name"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  이름
                </label>
                <input
                  id="new-employee-name"
                  type="text"
                  maxLength={NAME_MAX_LENGTH}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="예: 홍길동"
                  disabled={!isAuthorizedAdmin || submitting}
                  className="w-full h-10 px-3 bg-white border border-[#D8D3C8] rounded-lg text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30 focus:border-[#8A6A28] disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="new-employee-rank"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  직급 선택
                </label>
                <select
                  id="new-employee-rank"
                  value={newRankPreset}
                  onChange={(e) => setNewRankPreset(e.target.value)}
                  disabled={!isAuthorizedAdmin || submitting}
                  className="w-full h-10 px-3 bg-white border border-[#D8D3C8] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30 focus:border-[#8A6A28] disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {PRESET_RANKS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                  <option value="__custom__">직접 입력...</option>
                </select>
              </div>

              {newRankPreset === '__custom__' && (
                <div className="sm:col-span-3">
                  <label
                    htmlFor="new-employee-custom-rank"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    직급 직접 입력
                  </label>
                  <input
                    id="new-employee-custom-rank"
                    type="text"
                    maxLength={RANK_MAX_LENGTH}
                    value={newCustomRank}
                    onChange={(e) => setNewCustomRank(e.target.value)}
                    placeholder="예: 수석연구원"
                    disabled={!isAuthorizedAdmin || submitting}
                    className="w-full h-10 px-3 bg-white border border-[#D8D3C8] rounded-lg text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30 focus:border-[#8A6A28] disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
              )}

              <div
                className={`${
                  newRankPreset === '__custom__' ? 'sm:col-span-2' : 'sm:col-span-5'
                } flex items-end`}
              >
                <button
                  type="submit"
                  disabled={!isAuthorizedAdmin || submitting}
                  className="w-full sm:w-auto h-10 px-5 bg-[#0B0F17] text-[#E2C27D] text-sm font-semibold rounded-lg hover:bg-[#1A2233] disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? '저장 중...' : '회사원 추가'}</span>
                </button>
              </div>
            </div>

            {/* Formatting toolbar + live preview for new employee */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-medium text-slate-500">텍스트 서식</span>
                <StyleToolbar
                  styleValue={newStyle}
                  disabled={!isAuthorizedAdmin || submitting}
                  onChange={setNewStyle}
                />
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span>미리보기:</span>
                <span className={`text-sm ${previewStyleClasses}`}>
                  {newName.trim() || '홍길동'} · {resolvedPreviewRank}
                </span>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-medium text-red-700" role="alert">
                {formError}
              </p>
            )}
          </form>

          {isAuthorizedAdmin && employees.length === 0 && !loading && (
            <div className="pt-3 border-t border-[#EFECE4] flex items-center justify-between gap-4">
              <span className="text-xs text-slate-600">
                초기 명단을 빠르게 구성하려면 샘플 임직원 6명을 등록할 수 있습니다.
              </span>
              <button
                type="button"
                onClick={() => void handleSeedSamples()}
                disabled={seeding}
                className="h-9 px-3.5 bg-[#0B0F17] text-[#FAF8F5] text-xs font-medium rounded-lg hover:bg-[#1A2233] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Database className="w-3.5 h-3.5 text-[#E2C27D]" aria-hidden="true" />
                <span>{seeding ? '등록 중...' : '기본 임직원 샘플 추가'}</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Interactive Rank Filter Tabs */}
      {uniqueRanks.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {uniqueRanks.map((rank) => {
            const active = selectedRankFilter === rank;
            return (
              <button
                key={rank}
                type="button"
                onClick={() => setSelectedRankFilter(rank)}
                className={`h-8 px-3 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0B0F17] text-[#E2C27D]'
                    : 'bg-white border border-[#E5E2DA] text-slate-600 hover:text-[#111827] hover:bg-[#FAF9F6]'
                }`}
              >
                {rank}
              </button>
            );
          })}
        </div>
      )}

      {/* Employee Table */}
      <section className="bg-white border border-[#E5E2DA] rounded-xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-[#EFECE4]">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-4 w-6 bg-slate-100 rounded animate-pulse" />
                  <div className="h-4 w-28 bg-slate-100 rounded animate-pulse" />
                </div>
                <div className="h-4 w-16 bg-slate-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-2">
            <p className="text-base font-semibold text-[#111827]">
              {searchQuery.trim()
                ? '검색 조건에 일치하는 회사원이 없습니다'
                : '등록된 회사원이 없습니다'}
            </p>
            <p className="text-sm text-slate-500">
              {isAdminMode
                ? '위 어드민 패널에서 새로운 회사원을 추가해 보세요.'
                : '현재 등록된 임직원 명단이 비어 있습니다.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E2DA] bg-[#FAF9F6] text-xs font-semibold text-slate-500">
                  <th className="py-3.5 pl-6 pr-3 w-16">번호</th>
                  <th className="py-3.5 px-4">이름</th>
                  <th className="py-3.5 px-4">직급</th>
                  {isAdminMode && <th className="py-3.5 px-4">서식 (진하게 · 기울임 · 밑줄 · 색상)</th>}
                  {isAdminMode && <th className="py-3.5 pl-4 pr-6 text-right">관리</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {filteredEmployees.map((emp, idx) => {
                  const isCustomEditing = editingCustomId === emp.id;
                  const isNameEditing = editingNameId === emp.id;
                  const isPresetValue = (PRESET_RANKS as readonly string[]).includes(emp.rank);
                  const styleClasses = getEmployeeTextClasses(emp);

                  return (
                    <tr key={emp.id} className="hover:bg-[#FAF9F6]/90 transition-colors">
                      <td className="py-4 pl-6 pr-3 font-mono-tabular text-xs text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </td>

                      {/* 이름 */}
                      <td className="py-4 px-4">
                        {isAdminMode && isAuthorizedAdmin && isNameEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              maxLength={NAME_MAX_LENGTH}
                              value={editingNameValue}
                              onChange={(e) => setEditingNameValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void handleUpdateName(emp.id, editingNameValue);
                                } else if (e.key === 'Escape') {
                                  setEditingNameId(null);
                                }
                              }}
                              aria-label={`${emp.name} 이름 수정`}
                              className="h-8 w-28 px-2.5 bg-white border border-[#C9A45C] rounded-md text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30"
                            />
                            <button
                              type="button"
                              disabled={savingId === emp.id}
                              onClick={() => void handleUpdateName(emp.id, editingNameValue)}
                              aria-label="이름 저장"
                              className="h-8 px-2 bg-[#0B0F17] text-[#E2C27D] text-xs font-medium rounded-md hover:bg-[#1A2233] whitespace-nowrap shrink-0"
                            >
                              저장
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNameId(null)}
                              aria-label="이름 수정 취소"
                              className="h-8 w-7 inline-flex items-center justify-center text-slate-500 hover:text-slate-900"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={styleClasses}>{emp.name}</span>
                            {isAdminMode && isAuthorizedAdmin && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNameId(emp.id);
                                  setEditingNameValue(emp.name);
                                }}
                                title="이름 수정"
                                aria-label={`${emp.name} 이름 수정`}
                                className="p-1 text-slate-400 hover:text-[#8A6A28] rounded transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {/* 직급 */}
                      <td className="py-4 px-4">
                        {isAdminMode && isAuthorizedAdmin ? (
                          isCustomEditing ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                maxLength={RANK_MAX_LENGTH}
                                value={editingCustomRankValue}
                                onChange={(e) => setEditingCustomRankValue(e.target.value)}
                                placeholder="직급 입력"
                                className="h-8 w-28 px-2.5 bg-white border border-[#C9A45C] rounded-md text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30"
                              />
                              <button
                                type="button"
                                disabled={savingId === emp.id}
                                onClick={() => void handleUpdateRank(emp.id, editingCustomRankValue)}
                                className="h-8 px-2.5 bg-[#0B0F17] text-[#E2C27D] text-xs font-medium rounded-md hover:bg-[#1A2233] whitespace-nowrap shrink-0"
                              >
                                저장
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCustomId(null);
                                  setEditingCustomRankValue('');
                                }}
                                className="h-8 px-2 text-xs text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                              >
                                취소
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`${emp.name} 직급 변경`}
                                value={isPresetValue ? emp.rank : '__custom_current__'}
                                disabled={savingId === emp.id}
                                onChange={(e) => {
                                  const nextVal = e.target.value;
                                  if (nextVal === '__custom_edit__') {
                                    setEditingCustomId(emp.id);
                                    setEditingCustomRankValue(emp.rank);
                                  } else if (nextVal !== '__custom_current__') {
                                    void handleUpdateRank(emp.id, nextVal);
                                  }
                                }}
                                className="h-8 px-2.5 bg-white border border-[#D8D3C8] rounded-md text-xs font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/30 focus:border-[#8A6A28]"
                              >
                                {!isPresetValue && (
                                  <option value="__custom_current__">{emp.rank}</option>
                                )}
                                {PRESET_RANKS.map((rankOpt) => (
                                  <option key={rankOpt} value={rankOpt}>
                                    {rankOpt}
                                  </option>
                                ))}
                                <option value="__custom_edit__">직접 입력...</option>
                              </select>
                              {savedId === emp.id && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  저장됨
                                </span>
                              )}
                            </div>
                          )
                        ) : (
                          <span className={styleClasses}>{emp.rank}</span>
                        )}
                      </td>

                      {/* 서식 (어드민 모드 전용) */}
                      {isAdminMode && (
                        <td className="py-4 px-4">
                          {isAuthorizedAdmin ? (
                            <StyleToolbar
                              compact
                              disabled={savingId === emp.id}
                              styleValue={{
                                isBold: emp.isBold,
                                isItalic: emp.isItalic,
                                isUnderline: emp.isUnderline,
                                isStrike: emp.isStrike,
                                textColor: emp.textColor,
                              }}
                              onChange={(nextStyle) => void handleUpdateStyle(emp.id, nextStyle)}
                            />
                          ) : (
                            <span className="text-xs text-slate-400">로그인 필요</span>
                          )}
                        </td>
                      )}

                      {/* 관리 (삭제) */}
                      {isAdminMode && (
                        <td className="py-4 pl-4 pr-6 text-right">
                          {isAuthorizedAdmin ? (
                            confirmDeleteId === emp.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={savingId === emp.id}
                                  onClick={() => void handleDeleteEmployee(emp.id)}
                                  className="h-8 px-2.5 bg-red-700 text-white text-xs font-medium rounded-md hover:bg-red-800 whitespace-nowrap shrink-0"
                                >
                                  삭제 확인
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-8 px-2 text-xs text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                                >
                                  취소
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(emp.id)}
                                aria-label={`${emp.name} 삭제`}
                                className="h-8 px-2.5 text-xs font-medium text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>삭제</span>
                              </button>
                            )
                          ) : (
                            <span className="text-xs text-slate-400">로그인 필요</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
