
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Mail } from 'lucide-react';

const formSchema = z.object({
  email: z.string().email({ message: "Alamat email tidak valid." }),
});

export function ForgotPasswordForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, values.email);
      toast({
        title: "Tautan Terkirim!",
        description: "Tautan untuk mengatur ulang kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk.",
      });
      setEmailSent(true);
    } catch (error: any) {
        let description = "Terjadi kesalahan. Silakan coba lagi.";
        if (error.code === 'auth/user-not-found') {
            description = "Tidak ada pengguna yang ditemukan dengan email ini.";
        }
        toast({
            variant: "destructive",
            title: "Gagal Mengirim Tautan",
            description,
        });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (emailSent) {
      return (
          <div className="text-center">
              <h3 className="text-lg font-semibold">Periksa Email Anda</h3>
              <p className="text-muted-foreground mt-2 text-sm">
                  Kami telah mengirimkan instruksi untuk mengatur ulang kata sandi ke email Anda. Jika tidak muncul dalam beberapa menit, periksa folder spam Anda.
              </p>
          </div>
      )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" suppressHydrationWarning>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Alamat Email</FormLabel>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <FormControl>
                  <Input placeholder="anda@contoh.com" {...field} className="pl-10" />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting} suppressHydrationWarning>
          {isSubmitting ? 'Mengirim...' : 'Kirim Tautan Reset'}
        </Button>
      </form>
    </Form>
  );
}
