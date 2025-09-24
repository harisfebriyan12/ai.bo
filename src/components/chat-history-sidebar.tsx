
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { SupabaseClient } from '@/lib/supabase-client';
import { Chat } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AppLogo } from '@/components/app-logo';
import { PlusCircle, Zap, MessageSquare, Trash2, MoreHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const ProUserEmail = 'haris.febriyan.stmik@krw.horizon.ac.id';

export default function ChatHistorySidebar() {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [chats, setChats] = useState<Chat[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const isProUser = user?.email === ProUserEmail;
    
    useEffect(() => {
        const loadChats = async () => {
            if (!user?.uid) return;
            
            try {
                const userChats = await SupabaseClient.getUserChats(user.uid);
                setChats(userChats);
            } catch (error) {
                console.error('Error loading chats:', error);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Failed to load chat history'
                });
            } finally {
                setIsLoading(false);
            }
        };

        loadChats();
    }, [user?.uid]);
    
    const handleNewChat = () => {
        // Force a full page reload to ensure the chat state is cleared
        window.location.href = '/';
    };
    
    const handleDeleteChat = async (chatId: string, chatTitle: string) => {
        try {
            await SupabaseClient.deleteChat(chatId);
            setChats(prev => prev.filter(chat => chat.id !== chatId));
            toast({
                title: 'Chat Deleted',
                description: `"${chatTitle}" has been deleted.`
            });
            
            // If we're currently viewing this chat, redirect to home
            if (window.location.pathname.includes(chatId)) {
                router.push('/');
            }
        } catch (error) {
            console.error('Error deleting chat:', error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to delete chat'
            });
        }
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
                <div className="px-3 space-y-1">
                    {isLoading ? (
                        <div className="space-y-2">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-10 bg-secondary/50 rounded-lg animate-pulse" />
                            ))}
                        </div>
                    ) : chats.length === 0 ? (
                        <div className="text-center text-sm text-muted-foreground p-4 my-2 rounded-lg bg-secondary/50 border border-dashed border-border flex flex-col items-center gap-2">
                            <MessageSquare className="h-6 w-6" />
                            <p>Belum ada riwayat obrolan.</p>
                        </div>
                    ) : (
                        chats.map((chat) => (
                            <div key={chat.id} className="group flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/80 transition-colors">
                                <Link 
                                    href={`/chat/${chat.id}`}
                                    className="flex-1 min-w-0 text-sm text-foreground hover:text-primary transition-colors"
                                >
                                    <div className="truncate font-medium">
                                        {chat.title}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {chat.createdAt.toLocaleDateString('id-ID')}
                                    </div>
                                </Link>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <DropdownMenuItem 
                                                    className="text-destructive focus:text-destructive"
                                                    onSelect={(e) => e.preventDefault()}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete Chat
                                                </DropdownMenuItem>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Delete Chat</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        Are you sure you want to delete "{chat.title}"? This action cannot be undone.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction 
                                                        onClick={() => handleDeleteChat(chat.id, chat.title)}
                                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                    >
                                                        Delete
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ))
                    )}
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
