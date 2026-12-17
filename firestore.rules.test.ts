/**
 * Security Rules Verification Specification for BJ응애닉스 Employee Directory.
 * Run against Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on employees',
    operation: 'create',
    path: '/employees/emp_1',
    auth: null,
    payload: { name: '홍길동', rank: '사원' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof',
    operation: 'create',
    path: '/employees/emp_2',
    auth: { uid: 'spoof-uid', email: 'lve34234@gmail.com', email_verified: false },
    payload: { name: '김철수', rank: '대리' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Non-admin verified user write',
    operation: 'create',
    path: '/employees/emp_3',
    auth: { uid: 'user-123', email: 'outsider@example.com', email_verified: true },
    payload: { name: '이영희', rank: '과장' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on create',
    operation: 'create',
    path: '/employees/emp_4',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { name: '박민수', rank: '부장', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Client-spoofed timestamp on create',
    operation: 'create',
    path: '/employees/emp_5',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { name: '최지우', rank: '팀장', createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized name poisoning',
    operation: 'create',
    path: '/employees/emp_6',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { name: '가'.repeat(50), rank: '사원' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Oversized rank poisoning',
    operation: 'create',
    path: '/employees/emp_7',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { name: '정수진', rank: '직급'.repeat(20) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Type poisoning on update',
    operation: 'update',
    path: '/employees/emp_1',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { rank: 12345 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt mutation',
    operation: 'update',
    path: '/employees/emp_1',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { createdAt: '2021-01-01T00:00:00Z', rank: '이사' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Shadow field injection on update',
    operation: 'update',
    path: '/employees/emp_1',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { rank: '상무', extraField: 'hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Malformed document ID poisoning',
    operation: 'create',
    path: '/employees/invalid$id!',
    auth: { uid: 'admin-uid', email: 'lve34234@gmail.com', email_verified: true },
    payload: { name: '강호동', rank: '전무' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized admin self-promotion',
    operation: 'create',
    path: '/admins/user-123',
    auth: { uid: 'user-123', email: 'outsider@example.com', email_verified: true },
    payload: { email: 'outsider@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
