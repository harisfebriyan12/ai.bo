
"use client";

import { AuthLoader, useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save, DownloadCloud } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChangePasswordForm } from '@/components/auth/change-password-form';
import { AppLayout } from '@/components/app-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User } from 'lucide-react';
import { useState } from 'react';
import { AvatarSelection } from '@/components/auth/avatar-selection';
import { useToast } from '@/hooks/use-toast';
import { setUserData } from '@/lib/firebase';
import { updateProfile } from 'firebase/auth';
import { capitalize } from '@/lib/utils';
import { exportChatsAction } from '../actions';
import JSZip from 'jszip';
import { Message } from '@/lib/types';


export default function SettingsPage() {
    const router = useRouter();
    const { user, userData, refreshUser } = useAuth();
    const { toast } = useToast();
    
    const getInitials = (email: string | null | undefined) => {
        if (!email) return '';
        return email.charAt(0).toUpperCase();
    }
    
    const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);


    const handleSaveProfile = async () => {
        if (!user || !selectedAvatar) return;
        
        setIsSaving(true);
        try {
            await updateProfile(user, { photoURL: selectedAvatar });
            await setUserData(user.uid, { photoDataUrl: selectedAvatar });
            await refreshUser();
            toast({
                title: "Sukses!",
                description: "Avatar profil Anda telah berhasil diperbarui.",
            });
            setSelectedAvatar(null); 
        } catch (error) {
            console.error("Error updating avatar: ", error);
            toast({
                variant: 'destructive',
                title: 'Gagal Menyimpan',
                description: 'Terjadi kesalahan saat mencoba memperbarui avatar Anda. Silakan coba lagi.'
            });
        } finally {
            setIsSaving(false);
        }
    };
    
    const formatChatToFileContent = (messages: Message[]): string => {
        return messages.map(msg => {
            const timestamp = new Date(msg.createdAt).toLocaleString('id-ID');
            let content = `[${timestamp}] ${msg.role.toUpperCase()}: ${msg.content}`;
            if (msg.image) content += `\n[Image Attached: ${msg.image.substring(0, 50)}...]`;
            if (msg.generatedImage) content += `\n[Image Generated: ${msg.generatedImage.substring(0, 50)}...]`;
            return content;
        }).join('\n\n');
    };

    const handleDownloadChats = async () => {
        if (!user) return;
        setIsDownloading(true);
        toast({
            title: 'Memulai Unduhan...',
            description: 'Sedang mengambil dan mengemas riwayat obrolan Anda.',
        });
        try {
            const chats = await exportChatsAction(user.uid);
            const chatIds = Object.keys(chats);

            if (chatIds.length === 0) {
                 toast({
                    title: 'Tidak Ada Data',
                    description: 'Tidak ada riwayat obrolan untuk diunduh.',
                });
                return;
            }

            const zip = new JSZip();
            
            chatIds.forEach(chatId => {
                const messages = chats[chatId];
                const fileContent = formatChatToFileContent(messages as Message[]);
                zip.file(`chat-${chatId}.txt`, fileContent);
            });

            const zipBlob = await zip.generateAsync({ type: 'blob' });

            const link = document.createElement('a');
            link.href = URL.createObjectURL(zipBlob);
            link.download = `sylent-chat-history-${new Date().toISOString().split('T')[0]}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast({
                title: 'Unduhan Selesai',
                description: 'File ZIP riwayat obrolan Anda telah berhasil dibuat.',
            });

        } catch (error) {
            console.error('Failed to export chats:', error);
            toast({
                variant: 'destructive',
                title: 'Gagal Mengunduh',
                description: 'Terjadi kesalahan saat mencoba mengekspor obrolan Anda.',
            });
        } finally {
            setIsDownloading(false);
        }
    };
    
    const avatarToShow = selectedAvatar || userData?.photoDataUrl || user?.photoURL;
    const displayName = user?.displayName ? capitalize(user.displayName) : 'Pengguna';

    return (
        <AuthLoader>
            <AppLayout>
                <main className="flex flex-col items-center justify-start w-full p-4 sm:p-6 md:p-8 bg-secondary/20 min-h-full">
                    <div className="w-full max-w-4xl">
                        <div className="flex justify-start items-center mb-6">
                            <Button variant="ghost" onClick={() => router.push('/')}>
                                <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Obrolan
                            </Button>
                        </div>

                        <Card className="w-full shadow-2xl border-border/20 bg-card/80 backdrop-blur-lg">
                            <CardHeader>
                                <CardTitle className="text-3xl font-bold font-headline">Pengaturan</CardTitle>
                                <CardDescription>Kelola pengaturan akun, profil, dan data Anda.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Tabs defaultValue="profile" className="w-full">
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="profile">Profil</TabsTrigger>
                                        <TabsTrigger value="account">Akun</TabsTrigger>
                                        <TabsTrigger value="data">Data</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="profile" className="mt-6">
                                        <Card className="bg-background/50 border-border/50">
                                            <CardHeader>
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <CardTitle>Profil</CardTitle>
                                                        <CardDescription>
                                                            Personalisasikan profil Anda. Saat ini masuk sebagai <span className="font-semibold text-foreground">{user?.email}</span>.
                                                        </CardDescription>
                                                    </div>
                                                     {selectedAvatar && (
                                                        <Button onClick={handleSaveProfile} disabled={isSaving}>
                                                            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                                            {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                                                        </Button>
                                                    )}
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-6">
                                                <div className="flex items-center gap-6 p-4 rounded-lg bg-background">
                                                    <Avatar className="h-24 w-24 border-4 border-primary/50 p-1">
                                                        <AvatarImage src={avatarToShow || undefined} alt={user?.email || 'User'} />
                                                        <AvatarFallback className="text-4xl bg-secondary">
                                                            {user?.email ? getInitials(user.email) : <User />}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <h3 className="text-xl font-bold">{displayName}</h3>
                                                        <p className="text-sm text-muted-foreground">{user?.email}</p>
                                                         <p className="text-xs text-muted-foreground mt-2">Kelola informasi profil Anda di sini.</p>
                                                    </div>
                                                </div>
                                                
                                                <AvatarSelection 
                                                    currentAvatar={avatarToShow}
                                                    onAvatarChange={setSelectedAvatar}
                                                />
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                    <TabsContent value="account" className="mt-6">
                                        <Card className="bg-background/50 border-border/50">
                                            <CardHeader>
                                                <CardTitle>Ubah Kata Sandi</CardTitle>
                                                <CardDescription>
                                                    Perbarui kata sandi Anda di sini. Pastikan kata sandi Anda kuat.
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <ChangePasswordForm />
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                    <TabsContent value="data" className="mt-6">
                                        <Card className="bg-background/50 border-border/50">
                                            <CardHeader>
                                                <CardTitle>Manajemen Data</CardTitle>
                                                <CardDescription>
                                                    Unduh salinan riwayat obrolan Anda dalam format .zip.
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <p className="text-sm text-muted-foreground mb-4">
                                                   Setiap obrolan akan disimpan sebagai file teks terpisah di dalam arsip ZIP.
                                                </p>
                                                <Button onClick={handleDownloadChats} disabled={isDownloading}>
                                                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DownloadCloud className="mr-2 h-4 w-4" />}
                                                    {isDownloading ? 'Mempersiapkan...' : 'Unduh Semua Obrolan'}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </AppLayout>
        </AuthLoader>
    );
}
