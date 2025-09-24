
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getAiResponse, describeImageAction, generateImageAction, detectImagePromptAction, editImageAction } from '@/app/actions';
import { Message } from '@/lib/types';
import { SupabaseClient } from '@/lib/supabase-client';

import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Paperclip, X, Loader2, Sparkles } from 'lucide-react';
import ChatMessage from './chat-message';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Textarea } from './ui/textarea';
import { TypingBubble } from './typing-bubble';
import { Button } from './ui/button';
import { useRouter } from 'next/navigation';
import { AppLogo } from './app-logo';
import { capitalize } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


const WelcomeMessage = () => {
    const { user } = useAuth();
    
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Selamat Pagi";
        if (hour < 15) return "Selamat Siang";
        if (hour < 18) return "Selamat Sore";
        return "Selamat Malam";
    }
    
    const displayName = user?.displayName ? capitalize(user.displayName) : user?.email;

    return (
        <div className="flex-1 flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full pt-10 pb-20 max-w-md mx-auto">
                <div className="bg-card/50 p-4 rounded-2xl shadow-lg mb-6 border-2 border-primary/10">
                    <AppLogo className="h-16 w-16 text-primary drop-shadow-[0_2px_4px_hsla(var(--primary),0.3)]" />
                </div>
                <h2 className="text-3xl font-bold text-foreground font-headline">
                    {getGreeting()}, {displayName}!
                </h2>
                <p className="mt-2 leading-relaxed">
                    Saya <span className="font-headline font-bold text-foreground">SYLENT</span>, asisten cerdas Anda. Mulai percakapan atau pilih obrolan dari riwayat untuk melanjutkan.
                </p>
            </div>
        </div>
    )
};


type ChatInterfaceProps = {
    chatId: string | null;
}

export default function ChatInterface({ chatId: initialChatId }: ChatInterfaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(initialChatId);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showImageGenConfirm, setShowImageGenConfirm] = useState(false);
  const [imageGenPrompt, setImageGenPrompt] = useState('');
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadChatData = async () => {
      if (initialChatId && user) {
        try {
          const chatData = await SupabaseClient.getChatWithMessages(initialChatId);
          if (chatData) {
            setMessages(chatData.messages);
            setCurrentChatId(initialChatId);
          }
        } catch (error) {
          console.error('Error loading chat:', error);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to load chat history'
          });
        }
      } else {
        // Clear state for new chat
        setMessages([]);
        setCurrentChatId(null);
      }
      setInput('');
      setImagePreview(null);
      setIsLoading(false);
      setIsBotTyping(false);
    };

    loadChatData();
  }, [initialChatId]);
  
  const addMessage = (message: Message) => {
    setMessages(prev => [...prev, message]);
  };

  const saveMessageToSupabase = async (chatId: string, message: Omit<Message, 'id' | 'createdAt'>) => {
    try {
      await SupabaseClient.addMessage(chatId, message);
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  const createNewChatIfNeeded = async (firstMessage: string): Promise<string> => {
    if (currentChatId) return currentChatId;
    
    if (!user?.uid) throw new Error('User not authenticated');
    
    // Generate title from first message (first 50 chars)
    const title = firstMessage.length > 50 ? firstMessage.substring(0, 50) + '...' : firstMessage;
    
    const newChatId = await SupabaseClient.createChat(user.uid, title);
    setCurrentChatId(newChatId);
    
    // Update URL to reflect new chat
    router.push(`/chat/${newChatId}`);
    
    return newChatId;
  };
  const updateMessage = (id: string, updates: Partial<Message>) => {
    setMessages(prev => 
        prev.map(m => m.id === id ? { ...m, ...updates } : m)
    );
  }

  const scrollToBottom = useCallback(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
           setTimeout(() => viewport.scrollTop = viewport.scrollHeight, 100);
      }
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0 || isBotTyping) {
        scrollToBottom();
    }
  }, [messages, isBotTyping, scrollToBottom]);
  
  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = event.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const file = items[i].getAsFile();
            if (file) {
                if (file.size > 4 * 1024 * 1024) { // 4MB limit
                    toast({
                        variant: 'destructive',
                        title: 'Gambar terlalu besar',
                        description: 'Ukuran gambar maksimal adalah 4MB.',
                    });
                    return;
                }
                const reader = new FileReader();
                reader.onloadend = () => {
                    setImagePreview(reader.result as string);
                };
                reader.readAsDataURL(file);
            }
        }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: 'Gambar terlalu besar',
          description: 'Ukuran gambar maksimal adalah 4MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSuggestion = (suggestion: string) => {
    setInput(`${suggestion}`);
  }

  const handleImageGeneration = async (promptToUse: string) => {
      setIsLoading(true);
      const placeholderMessageId = (Date.now() + 1).toString();
      const displayPrompt = promptToUse.toLowerCase().startsWith('/gambar') ? promptToUse.substring(8).trim() : promptToUse;
      
      addMessage({
          id: placeholderMessageId,
          role: 'bot',
          content: `Baik, saya akan membuatkan gambar untuk: "${displayPrompt}"`,
          isLoadingImage: true,
          createdAt: new Date()
      });

      try {
          const result = await generateImageAction({ prompt: promptToUse });

          updateMessage(placeholderMessageId, { 
              content: `Ini gambar yang Anda minta:`,
              generatedImage: result.imageDataUri,
              suggestion: result.revisedPrompt,
              isLoadingImage: false
          });
      } catch (imageError) {
           console.error('Image generation error:', imageError);
           updateMessage(placeholderMessageId, {
              role: 'system',
              content: 'Maaf, terjadi kesalahan saat membuat gambar. Silakan coba lagi atau dengan prompt yang berbeda.',
              isLoadingImage: false,
           });
      } finally {
        setIsLoading(false);
      }
  }
  
  const isEditPrompt = (text: string) => {
    const keywords = ['ubah', 'buatkan versi', 'jadikan', 'gaya', 'ganti', 'edit', 'transformasi', 'menjadi', 'seperti', 'dalam mode'];
    const lowerText = text.toLowerCase();
    return keywords.some(kw => lowerText.includes(kw));
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !imagePreview) || isLoading) {
        return;
    }
    
    setIsLoading(true);
    
    if (!user || !user.uid) {
        toast({
            title: "Anda tidak terautentikasi",
            description: "Silakan muat ulang halaman dan masuk jika diperlukan.",
            variant: "destructive"
        });
        setIsLoading(false);
        return;
    }

    const userMessageContent: Message = { 
      id: Date.now().toString(),
      role: 'user' as const, 
      content: input,
      createdAt: new Date(),
    };
    if (imagePreview) {
      userMessageContent.image = imagePreview;
    }
    
    // Add user message to state
    addMessage(userMessageContent);
    
    // Create chat if needed and save user message
    let chatId = currentChatId;
    try {
      chatId = await createNewChatIfNeeded(input);
      await saveMessageToSupabase(chatId, {
        role: userMessageContent.role,
        content: userMessageContent.content,
        image: userMessageContent.image,
        generatedImage: userMessageContent.generatedImage,
        suggestion: userMessageContent.suggestion,
        sentiment: userMessageContent.sentiment
      });
    } catch (error) {
      console.error('Error creating chat or saving message:', error);
    }
    
    const historyWithCurrentUserMessage = [...messages, userMessageContent];
    
    const currentInput = input;
    const currentImage = imagePreview;
    
    setInput('');
    setImagePreview(null);
    if(fileInputRef.current) fileInputRef.current.value = '';

    try {
       if (currentImage) {
         const placeholderMessageId = (Date.now() + 1).toString();
         const wantsToEdit = isEditPrompt(currentInput);
         
         const botMessage: Message = {
            id: placeholderMessageId,
            role: 'bot',
            content: wantsToEdit ? 'Baik, saya coba ubah gambarnya...' : 'Menganalisis gambar...',
            isLoadingImage: true,
            createdAt: new Date(),
         };
         addMessage(botMessage);
         
         if (wantsToEdit) {
            // Handle image-to-image editing
            try {
                const result = await editImageAction({ prompt: currentInput, photoDataUri: currentImage });
                updateMessage(placeholderMessageId, { 
                    content: 'Ini versi barunya:',
                    generatedImage: result.imageDataUri, 
                    isLoadingImage: false 
                });
                
                // Save bot response to Supabase
                if (chatId) {
                  await saveMessageToSupabase(chatId, {
                    role: 'bot',
                    content: 'Ini versi barunya:',
                    generatedImage: result.imageDataUri
                  });
                }
            } catch (editError) {
                console.error("Image edit error:", editError);
                updateMessage(placeholderMessageId, { 
                    content: 'Maaf, saya gagal mengubah gambar. Coba dengan instruksi yang berbeda.',
                    role: 'system',
                    isLoadingImage: false 
                });
            }
         } else {
            // Handle image description
            try {
              const result = await describeImageAction({ prompt: currentInput || 'Deskripsikan gambar ini.', photoDataUri: currentImage });
              updateMessage(placeholderMessageId, { 
                  content: result.response, 
                  suggestion: result.suggestion, 
                  isLoadingImage: false 
              });
              
              // Save bot response to Supabase
              if (chatId) {
                await saveMessageToSupabase(chatId, {
                  role: 'bot',
                  content: result.response,
                  suggestion: result.suggestion
                });
              }
            } catch (describeError) {
              console.error("Image describe error:", describeError);
              updateMessage(placeholderMessageId, { 
                  content: 'Maaf, saya gagal menganalisis gambar. Coba lagi.',
                  role: 'system',
                  isLoadingImage: false 
              });
            }
         }
      } else {
        const { isImagePrompt } = await detectImagePromptAction({ prompt: currentInput });

        if (isImagePrompt) {
            setImageGenPrompt(currentInput);
            setShowImageGenConfirm(true);
            setIsLoading(false); // Keep loading false until user confirms
        } else {
            setIsBotTyping(true);
            const historyForAi = historyWithCurrentUserMessage.map(m => ({
                role: m.role === 'bot' ? 'model' : 'user',
                content: [{ text: m.content }]
            })).filter(m => m.role === 'user' || m.role === 'model');

            try {
                const fullResponse = await getAiResponse({ prompt: currentInput, history: historyForAi });
                setIsBotTyping(false);

                const botMessage: Message = { 
                    id: (Date.now() + 1).toString(), 
                    role: 'bot', 
                    content: fullResponse, 
                    createdAt: new Date()
                };
                addMessage(botMessage);
                
                // Save bot response to Supabase
                if (chatId) {
                  await saveMessageToSupabase(chatId, {
                    role: 'bot',
                    content: fullResponse
                  });
                }
            } catch (chatError) {
                console.error('Chat generation error:', chatError);
                setIsBotTyping(false);
                addMessage({
                    id: (Date.now()+2).toString(),
                    role: 'system' as const,
                    content: 'Maaf, terjadi kesalahan saat memproses permintaan Anda. Silakan coba lagi.',
                    createdAt: new Date(),
                });
            }
        }
      }
    } catch (error) {
      console.error('General submission error:', error);
       addMessage({
        id: (Date.now()+2).toString(),
        role: 'system' as const,
        content: 'Maaf, terjadi kesalahan yang tidak terduga. Silakan coba lagi.',
        createdAt: new Date(),
      });
    } finally {
      setIsLoading(false);
      setIsBotTyping(false); 
    }
  };
  
  const showWelcomeMessage = !currentChatId && messages.length === 0;

  return (
    <TooltipProvider>
      <div className="flex h-full w-full flex-col bg-secondary/40 dark:bg-transparent">
          <ScrollArea className="flex-1" ref={scrollAreaRef}>
              <div className="space-y-8 max-w-4xl mx-auto py-6 px-4 md:px-0">
                  {showWelcomeMessage ? <WelcomeMessage /> : (
                      <>
                        {messages.map((message) => (
                            <ChatMessage key={message.id} message={message} onSuggestionClick={handleSuggestion} />
                        ))}
                        {isBotTyping && <TypingBubble />}
                      </>
                  )}
              </div>
          </ScrollArea>

          <div className="p-4 md:p-6 bg-background/80 backdrop-blur-sm border-t">
            <div className="max-w-4xl mx-auto">
              <div className="relative">
                  {imagePreview && (
                      <div className="absolute bottom-[calc(100%+1rem)] left-0 p-2 bg-card rounded-lg shadow-lg border">
                          <div className="relative w-24 h-24">
                              <Image src={imagePreview} alt="Pratinjau Gambar" fill objectFit="cover" className="rounded-md" />
                              <Button 
                              variant="destructive" 
                              size="icon" 
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full shadow-lg"
                              onClick={() => setImagePreview(null)}
                              >
                              <X className="h-4 w-4" />
                              </Button>
                          </div>
                      </div>
                  )}
                  <form onSubmit={handleSubmit} className="relative flex w-full items-center">
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden"
                        onChange={handleFileChange} 
                        accept="image/png, image/jpeg, image/gif, image/webp"
                      />
                      <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onPaste={handlePaste}
                        placeholder="Ketik pesan atau minta ai membuat gambar..."
                        className="flex-1 resize-none border-2 border-border/80 shadow-sm rounded-full bg-background/80 focus-visible:ring-primary focus-visible:ring-2 text-base py-3 pl-12 pr-28"
                        rows={1}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit(e as any);
                            }
                        }}
                        disabled={isLoading}
                      />
                      <Tooltip>
                          <TooltipTrigger asChild>
                              <Button type="button" size="icon" variant="ghost" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary" onClick={() => fileInputRef.current?.click()} disabled={isLoading}>
                                  <Paperclip className="h-5 w-5" />
                              </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                              <p>Lampirkan Gambar</p>
                          </TooltipContent>
                      </Tooltip>
                      <Button type="submit" size="icon" disabled={isLoading || (!input.trim() && !imagePreview)} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full shrink-0 h-9 w-9 bg-primary hover:bg-primary/90 shadow-md shadow-primary/30">
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                      </Button>
                  </form>
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2 px-2">
                SYLENT dapat menyebabkan kesalahan informasi.
              </p>
            </div>
          </div>
          <AlertDialog open={showImageGenConfirm} onOpenChange={setShowImageGenConfirm}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Konfirmasi Pembuatan Gambar
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Saya mendeteksi Anda ingin membuat gambar. Apakah Anda ingin melanjutkan dengan prompt di bawah ini?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="mt-2 p-3 bg-secondary rounded-md text-secondary-foreground italic">
                    "{imageGenPrompt}"
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setIsLoading(false)}>Batal</AlertDialogCancel>
                    <AlertDialogAction onClick={() => {
                        setShowImageGenConfirm(false);
                        handleImageGeneration(imageGenPrompt);
                    }}>
                        Ya, Buatkan Gambar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
