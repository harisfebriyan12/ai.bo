"use client";

import Link from 'next/link';
import { useAuth, AuthLoader } from '@/hooks/use-auth';
import { LoginForm } from '@/components/auth/login-form';
import { ThemeToggle } from '@/components/theme-toggle';
import { AppLogo } from '@/components/app-logo';

export default function LoginPage() {
  const { user, loading } = useAuth();

  if (loading || user) {
    return <AuthLoader>{null}</AuthLoader>;
  }

  return (
    <AuthLoader>
      <div className="relative min-h-screen w-full bg-background">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>
        <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
            <div className="flex flex-col items-center text-center mb-8">
                <div className="bg-background/60 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-border/20 mb-6">
                    <AppLogo className="h-16 w-16 text-primary" />
                </div>
                <h1 className="text-4xl font-bold font-headline text-foreground">Selamat Datang Kembali</h1>
                <p className="text-muted-foreground max-w-sm mt-2">Masuk ke akun SYLENT Anda untuk melanjutkan petualangan AI Anda.</p>
            </div>
            
            <div className="w-full max-w-sm bg-card/60 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl border border-border/20">
                <LoginForm />
            </div>

            <div className="mt-6 text-center text-sm">
                <p className="text-muted-foreground">
                    Belum punya akun?{' '}
                    <Link href="/signup" className="font-semibold text-primary hover:underline">
                        Daftar sekarang
                    </Link>
                </p>
            </div>
        </main>
      </div>
    </AuthLoader>
  );
}
