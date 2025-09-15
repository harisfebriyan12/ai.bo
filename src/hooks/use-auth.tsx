
"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, getUserData } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { AppLogo } from '@/components/app-logo';
import { cn } from '@/lib/utils';
import { DocumentData } from 'firebase/firestore';

type AuthContextType = {
  user: User | null;
  userData: DocumentData | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  loading: true,
  refreshUser: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (user: User | null) => {
    if (user) {
        const data = await getUserData(user.uid);
        setUserData(data);
    } else {
        setUserData(null);
    }
  }

  const refreshUser = useCallback(async () => {
    await auth.currentUser?.reload();
    setUser(auth.currentUser);
    if(auth.currentUser){
        await fetchUserData(auth.currentUser);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      await fetchUserData(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, loading, refreshUser }}>
      <AuthLoader>
        {children}
      </AuthLoader>
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export function AuthLoader({ children }: { children: React.ReactNode | null }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    const isAuthPage = pathname === '/login' || pathname === '/signup' || pathname === '/forgot-password';
    
    // If user is not logged in and is trying to access a protected page
    if (!user && !isAuthPage) {
      router.push('/login');
    }
    // If user is logged in and tries to access an auth page
    if (user && isAuthPage) {
      router.push('/');
    }
  }, [user, loading, router, pathname]);

  const isAuthPage = pathname === '/login' || pathname === '/signup' || pathname === '/forgot-password';

  // Determine if the loader should be shown
  // Show loader if:
  // 1. Auth state is loading.
  // 2. User is not logged in AND is on a protected page.
  // 3. User is logged in AND is on an auth page.
  const showLoader = loading || (!user && !isAuthPage) || (user && isAuthPage);

  if (showLoader) {
    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
            <style>
            {`
                @keyframes splash-fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes splash-zoom-in {
                    from { transform: scale(0.9); }
                    to { opacity: 1; }
                }
                .animate-splash-fade-in {
                    animation: splash-fade-in 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
                }
                .animate-splash-zoom-in {
                    animation: splash-zoom-in 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
                }
            `}
            </style>
            <div className="relative h-24 w-24 animate-splash-zoom-in [animation-delay:0.2s]">
                <AppLogo className="h-full w-full text-primary" />
            </div>
        </div>
    );
  }

  return <>{children}</>;
};
