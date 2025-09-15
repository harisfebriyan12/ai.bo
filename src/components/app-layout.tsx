
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { AppLogo } from '@/components/app-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, Settings, User, PanelLeftClose, PanelLeftOpen, Menu, CalendarDays } from 'lucide-react';
import ChatHistorySidebar from './chat-history-sidebar';
import { AuthLoader } from '@/hooks/use-auth';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { capitalize } from '@/lib/utils';


export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, userData } = useAuth();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const getInitials = (email: string | null | undefined) => {
    if (!email) return <User />;
    return email.charAt(0).toUpperCase();
  }
  
  const joinedDate = userData?.createdAt ? format(userData.createdAt.toDate(), "d MMMM yyyy", { locale: id }) : null;
  const avatarToShow = userData?.photoDataUrl || user?.photoURL;
  const displayName = user?.displayName ? capitalize(user.displayName) : 'Pengguna';

  const userMenu = (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border-2 border-primary/50">
                <AvatarImage src={avatarToShow || ''} alt={user?.email || 'User'} />
                <AvatarFallback className="bg-secondary font-semibold text-lg">
                  {getInitials(user?.email)}
                </AvatarFallback>
              </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-2 p-2">
                <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border-2 border-primary/50">
                        <AvatarImage src={avatarToShow || ''} alt={user?.email || 'User'} />
                        <AvatarFallback className="bg-secondary font-semibold text-lg">
                        {getInitials(user?.email)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-semibold leading-none truncate">{displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground truncate">
                        {user?.email}
                        </p>
                    </div>
                </div>
                {joinedDate && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                        <CalendarDays className="h-4 w-4" />
                        <span>Bergabung pada {joinedDate}</span>
                    </div>
                )}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push('/settings')}>
            <Settings className="mr-2 h-4 w-4" />
            <span>Pengaturan Akun</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive focus:bg-destructive/10">
              <LogOut className="mr-2 h-4 w-4" />
            <span>Keluar</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  );

  const sidebar = <ChatHistorySidebar />;

  return (
    <AuthLoader>
      <div className="h-screen w-full bg-background md:grid" style={{ gridTemplateColumns: isSidebarOpen ? '18rem 1fr' : '0 1fr', transition: 'grid-template-columns 0.3s ease-in-out' }}>
        <aside className={cn("hidden md:flex flex-col bg-card text-card-foreground border-r transition-all duration-300 overflow-hidden", isSidebarOpen ? 'w-72' : 'w-0')}>
            {sidebar}
        </aside>

        <div className="flex flex-1 flex-col relative overflow-hidden">
            <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 md:px-6 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
                 <div className="flex items-center gap-2">
                    <Sheet>
                      <SheetTrigger asChild>
                         <Button variant="ghost" size="icon" className="md:hidden">
                           <Menu className="h-6 w-6" />
                         </Button>
                      </SheetTrigger>
                      <SheetContent side="left" className="p-0 w-72 bg-card">
                          {sidebar}
                      </SheetContent>
                    </Sheet>
                    <Button variant="ghost" size="icon" className="hidden md:inline-flex" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                      {isSidebarOpen ? <PanelLeftClose className="h-6 w-6" /> : <PanelLeftOpen className="h-6 w-6" />}
                    </Button>
                 </div>
                 <div className="flex items-center gap-3">
                    <ThemeToggle />
                    {userMenu}
                </div>
            </header>
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
        </div>
      </div>
    </AuthLoader>
  );
}

    