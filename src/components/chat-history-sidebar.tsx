
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AppLogo } from '@/components/app-logo';
import { PlusCircle, Zap, ArchiveX } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const ProUserEmail = 'haris.febriyan.stmik@krw.horizon.ac.id';

export default function ChatHistorySidebar() {
    const { user } = useAuth();
    const router = useRouter();

    const isProUser = user?.email === ProUserEmail;
    
    const handleNewChat = () => {
        // Force a full page reload to ensure the chat state is cleared
        window.location.href = '/';
    };

    return (
        <div className="flex flex-col h-full bg-card">
            <div className="flex items-center justify-between gap-3 p-4 h-16 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10">
                <Link href="/" className="flex items-center gap-3">
                     <div className="p-1.5 bg-primary/10 rounded-lg">
                        <AppLogo className="h-7 w-7 text-primary" />
                    </div>
                    <h1 className="text-xl font-bold font-headline text-foreground">SYLENT</h1>
                </Link>
            </div>
            <div className="p-3">
                 <Button className="w-full h-11 text-base shadow-sm bg-primary/90 hover:bg-primary text-primary-foreground" onClick={handleNewChat}>
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Obrolan Baru
                </Button>
            </div>
            <ScrollArea className="flex-1">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-4">Riwayat</h2>
                <div className="text-center text-sm text-muted-foreground p-4 mx-3 my-2 rounded-lg bg-secondary/50 border border-dashed border-border flex flex-col items-center gap-2">
                    <ArchiveX className="h-6 w-6" />
                    <p>Riwayat obrolan dinonaktifkan.</p>
                </div>
            </ScrollArea>
            {!isProUser && (
                <div className="p-4 border-t">
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="outline" className="w-full border-primary/50 text-primary hover:text-primary hover:bg-primary/10">
                                <Zap className="mr-2 h-4 w-4 fill-current" />
                                Tingkatkan ke Pro
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Fitur Dalam Pengembangan</AlertDialogTitle>
                            <AlertDialogDescription>
                                Fitur Pro sedang dalam tahap pengembangan dan belum tersedia. Untuk informasi lebih lanjut, hubungi layanan kami di <span className="font-semibold text-foreground">{ProUserEmail}</span>. Terima kasih atas kesabaran Anda!
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogAction>Mengerti</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            )}
             <div className="p-4 border-t text-center text-xs text-muted-foreground/50">
                &copy; {new Date().getFullYear()} SYLENT.
            </div>
        </div>
    );
}
