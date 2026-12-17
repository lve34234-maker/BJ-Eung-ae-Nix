import type { Timestamp } from 'firebase/firestore';

export const ADMIN_PASSCODE = 'admin1234';
export const ADMIN_EMAIL = 'lve34234@gmail.com';

export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 40;
export const RANK_MIN_LENGTH = 1;
export const RANK_MAX_LENGTH = 30;

export const PRESET_RANKS = [
  '회장',
  '부회장',
  '사장',
  '부사장',
  '전무',
  '상무',
  '이사',
  '부장',
  '차장',
  '과장',
  '대리',
  '주임',
  '사원',
  '인턴',
] as const;

export type EmployeeTextColor = 'default' | 'gold' | 'navy' | 'emerald' | 'crimson';

export interface EmployeeTextStyle {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrike: boolean;
  textColor: EmployeeTextColor;
}

export const DEFAULT_EMPLOYEE_STYLE: EmployeeTextStyle = {
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrike: false,
  textColor: 'default',
};

export const TEXT_COLOR_OPTIONS: Array<{
  value: EmployeeTextColor;
  label: string;
  swatchClass: string;
  textClass: string;
}> = [
  {
    value: 'default',
    label: '기본',
    swatchClass: 'bg-[#111827]',
    textClass: 'text-[#111827]',
  },
  {
    value: 'gold',
    label: '골드',
    swatchClass: 'bg-[#8A6A28]',
    textClass: 'text-[#8A6A28]',
  },
  {
    value: 'navy',
    label: '네이비',
    swatchClass: 'bg-[#1E3A8A]',
    textClass: 'text-[#1E3A8A]',
  },
  {
    value: 'emerald',
    label: '에메랄드',
    swatchClass: 'bg-[#065F46]',
    textClass: 'text-[#065F46]',
  },
  {
    value: 'crimson',
    label: '와인',
    swatchClass: 'bg-[#9F1239]',
    textClass: 'text-[#9F1239]',
  },
];

export function isValidTextColor(value: unknown): value is EmployeeTextColor {
  return (
    value === 'default' ||
    value === 'gold' ||
    value === 'navy' ||
    value === 'emerald' ||
    value === 'crimson'
  );
}

export function getEmployeeTextClasses(style: EmployeeTextStyle): string {
  const colorEntry =
    TEXT_COLOR_OPTIONS.find((item) => item.value === style.textColor) ??
    TEXT_COLOR_OPTIONS[0];

  const weightClass = style.isBold ? 'font-bold' : 'font-medium';
  const italicClass = style.isItalic ? 'italic' : '';
  const decorationClasses: string[] = [];
  if (style.isUnderline) decorationClasses.push('underline underline-offset-4');
  if (style.isStrike) decorationClasses.push('line-through');

  return [
    colorEntry.textClass,
    weightClass,
    italicClass,
    decorationClasses.join(' '),
  ]
    .filter(Boolean)
    .join(' ');
}

export interface Employee extends EmployeeTextStyle {
  id: string;
  name: string;
  rank: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const INITIAL_SAMPLE_EMPLOYEES: Array<{
  name: string;
  rank: string;
  isBold?: boolean;
  textColor?: EmployeeTextColor;
}> = [
  { name: '김나윤', rank: '회장', isBold: true, textColor: 'gold' },
  { name: '박서준', rank: '사장', isBold: true, textColor: 'navy' },
  { name: '이민지', rank: '부장' },
  { name: '정우성', rank: '과장' },
  { name: '최유진', rank: '대리' },
  { name: '한지민', rank: '사원' },
];
