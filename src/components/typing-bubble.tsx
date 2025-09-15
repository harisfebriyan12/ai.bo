'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AppLogo } from './app-logo';

export function TypingBubble() {
  return (
    <div className="flex items-end gap-3 justify-start">
        <Avatar className="h-9 w-9 shrink-0 shadow-sm">
            <AvatarFallback className="bg-primary text-primary-foreground">
                <AppLogo className="h-6 w-6" />
            </AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
            <div className="px-4 py-2.5 rounded-2xl bg-secondary rounded-bl-lg">
                <div className="flex items-center justify-center gap-1.5 h-[20px]">
                    <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0s]"></span>
                    <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0.2s]"></span>
                    <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:0.4s]"></span>
                </div>
            </div>
        </div>
    </div>
  );
}
