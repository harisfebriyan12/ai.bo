"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

// A static, hardcoded list of 200 reliable avatar URLs.
// This removes any dynamic generation logic to prevent bugs.
const staticAvatars = [
  // Mix of styles from DiceBear and Picsum for variety and reliability
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/adventurer/png?seed=adventurer${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/bottts/png?seed=robot${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/fun-emoji/png?seed=emoji${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/icons/png?seed=icon${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/initials/png?seed=initials${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://picsum.photos/seed/picsum${i}/128/128`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/micah/png?seed=micah${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/miniavs/png?seed=miniavs${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/pixel-art/png?seed=pixel${i}`),
  ...Array.from({ length: 20 }, (_, i) => `https://api.dicebear.com/8/shapes/png?seed=shape${i}`),
].map(url => `${url}&radius=50`); // Ensure all avatars are rounded


interface AvatarSelectionProps {
    currentAvatar: string | null | undefined;
    onAvatarChange: (url: string) => void;
}

export function AvatarSelection({ currentAvatar, onAvatarChange }: AvatarSelectionProps) {
    
    return (
        <Card className="bg-background/30">
            <CardHeader>
                <CardTitle>Pilih Avatar Anda</CardTitle>
                <CardDescription>Personalisasikan profil Anda dengan memilih salah satu dari 200 avatar yang tersedia di bawah ini.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-72 w-full rounded-lg border">
                    <div className="p-4 grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-3">
                        {staticAvatars.map((url) => (
                            <div
                                key={url}
                                className={cn(
                                    "p-1 rounded-full cursor-pointer transition-all duration-200",
                                    "ring-2 ring-transparent hover:ring-primary",
                                    currentAvatar === url && "ring-primary ring-offset-2 ring-offset-background"
                                )}
                                onClick={() => onAvatarChange(url)}
                            >
                                <Avatar className="h-full w-full">
                                    <AvatarImage src={url} alt="Avatar" />
                                    <AvatarFallback>
                                        <Skeleton className="h-full w-full rounded-full" />
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
