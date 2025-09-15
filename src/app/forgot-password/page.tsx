
"use client";

import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { AppLogo } from '@/components/app-logo';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';

export default function ForgotPasswordPage() {
  return (
    <div className="relative min-h-screen w-full bg-background">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
          <div className="flex flex-col items-center text-center mb-8">
              <div className="bg-background/60 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-border/20 mb-6">
                  <AppLogo className="h-16 w-16 text-primary" />
              </div>
              <h1 className="text-4xl font-bold font-headline text-foreground">Lupa Kata Sandi?</h1>
              <p className="text-muted-foreground max-w-sm mt-2">Jangan khawatir. Masukkan email Anda dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda.</p>
          </div>
          
          <div className="w-full max-w-sm bg-card/60 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl border border-border/20">
              <ForgotPasswordForm />
          </div>

          <div className="mt-6 text-center text-sm">
              <p className="text-muted-foreground">
                  Ingat kata sandi Anda?{' '}
                  <Link href="/login" className="font-semibold text-primary hover:underline">
                      Masuk di sini
                  </Link>
              </p>
          </div>
      </main>
    </div>
  );
}
