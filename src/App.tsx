import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { CompanyHeader, type PageView } from './components/CompanyHeader';
import { EmployeeDirectoryPage } from './components/EmployeeDirectoryPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeOverview } from './components/HomeOverview';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import {
  ADMIN_EMAIL,
  isValidTextColor,
  type Employee,
} from './types/employee';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminDocPresent, setIsAdminDocPresent] = useState(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified && nextUser.email !== ADMIN_EMAIL) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminDocPresent(adminSnap.exists());
        } catch {
          setIsAdminDocPresent(false);
        }
      } else {
        setIsAdminDocPresent(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firestore employees collection in real time
  useEffect(() => {
    const employeesPath = 'employees';
    const employeesQuery = query(
      collection(db, employeesPath),
      where('isPublic', '==', true),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      employeesQuery,
      (snapshot) => {
        const items: Employee[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: typeof data.name === 'string' ? data.name : '',
            rank: typeof data.rank === 'string' ? data.rank : '',
            isBold: Boolean(data.isBold),
            isItalic: Boolean(data.isItalic),
            isUnderline: Boolean(data.isUnderline),
            isStrike: Boolean(data.isStrike),
            textColor: isValidTextColor(data.textColor) ? data.textColor : 'default',
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        items.sort((a, b) => {
          const aTime =
            a.createdAt && typeof a.createdAt.toMillis === 'function'
              ? a.createdAt.toMillis()
              : Number.MAX_SAFE_INTEGER;
          const bTime =
            b.createdAt && typeof b.createdAt.toMillis === 'function'
              ? b.createdAt.toMillis()
              : Number.MAX_SAFE_INTEGER;
          return aTime - bTime;
        });
        setEmployees(items);
        setLoadingEmployees(false);
      },
      (error) => {
        setLoadingEmployees(false);
        try {
          handleFirestoreError(error, OperationType.LIST, employeesPath);
        } catch (wrapped) {
          setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return unsubscribe;
  }, []);

  const isAuthorizedAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email === ADMIN_EMAIL || isAdminDocPresent),
  );

  const handleActivateAdmin = () => {
    setIsAdminMode(true);
    setSearchQuery('');
    setCurrentPage('employees');
  };

  const handleExitAdmin = () => {
    setIsAdminMode(false);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearchSubmit = (value: string) => {
    if (value.trim() && currentPage !== 'employees') {
      setCurrentPage('employees');
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google sign-in failed:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign-out failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#111827]">
      <CompanyHeader
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        onActivateAdmin={handleActivateAdmin}
        onExitAdmin={handleExitAdmin}
        isAdminMode={isAdminMode}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      <div className="flex-1">
        {currentPage === 'home' ? (
          <HomeOverview
            employees={employees}
            loading={loadingEmployees}
            isAdminMode={isAdminMode}
            onNavigate={setCurrentPage}
          />
        ) : (
          <EmployeeDirectoryPage
            employees={employees}
            loading={loadingEmployees}
            searchQuery={searchQuery}
            isAdminMode={isAdminMode}
            user={user}
            isAuthorizedAdmin={isAuthorizedAdmin}
            authReady={authReady}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onError={setAsyncError}
          />
        )}
      </div>

      <footer className="border-t border-[#E5E2DA] bg-white mt-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-editorial text-slate-700">BJ응애닉스 · 김나윤 회장님</span>
          <span className="font-editorial text-[#8A6A28] font-semibold">힘들땐 한잔!</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
