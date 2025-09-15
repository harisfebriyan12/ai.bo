
'use client';

import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, AlertTriangle, Wand2, Download, Copy, Check, Eye, Code, FileText, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Skeleton } from './ui/skeleton';
import { AppLogo } from './app-logo';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Message = {
  id: string;
  role: 'user' | 'bot' | 'system';
  content: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  image?: string; // User uploaded image
  generatedImage?: string; // AI generated image
  suggestion?: string; // AI suggested prompt
  isLoadingImage?: boolean;
  createdAt: Date;
};

type ChatMessageProps = {
  message: Message;
  onSuggestionClick: (suggestion: string) => void;
};


const SentimentIcon = ({ sentiment }: { sentiment?: string }) => {
  if (!sentiment) return null;
  const lowerSentiment = sentiment.toLowerCase();

  if (lowerSentiment.includes('positive')) {
    return <span title="Positif" className="text-xl">😀</span>;
  }
  if (lowerSentiment.includes('neutral')) {
    return <span title="Netral" className="text-xl">😐</span>;
  }
  if (lowerSentiment.includes('negative')) {
    return <span title="Negatif" className="text-xl">😠</span>;
  }
  return null;
};

const CodeBlock = ({ node, inline, className, children, ...props }: any) => {
    const [isCopied, setIsCopied] = useState(false);
    
    const match = /language-(\w+)/.exec(className || '');
    const codeString = String(children).replace(/\n$/, '');

    const handleCopy = () => {
        navigator.clipboard.writeText(codeString);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    if (inline) {
        return (
            <code className="bg-secondary px-1.5 py-0.5 rounded-md font-mono text-sm" {...props}>
                {children}
            </code>
        );
    }
    
    const codeContent = `\`\`\`${className || ''}\n${children}\n\`\`\``;

    return (
        <div className="my-4 rounded-xl border bg-secondary/50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-1.5 border-b bg-background/50">
                <span className="text-xs text-muted-foreground">{match ? match[1] : 'code'}</span>
                <button onClick={handleCopy} className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5">
                    {isCopied ? <Check size={14} /> : <Copy size={14} />}
                    {isCopied ? 'Disalin!' : 'Salin'}
                </button>
            </div>
            <SyntaxHighlighter
                style={oneDark}
                language={match ? match[1] : undefined}
                PreTag="div"
                {...props}
                customStyle={{ 
                    margin: 0, 
                    padding: '1rem',
                    backgroundColor: 'transparent',
                    fontSize: '0.875rem'
                }}
                codeTagProps={{ style: { fontFamily: 'var(--font-code)' } }}
            >
                {codeString}
            </SyntaxHighlighter>
        </div>
    );
};


export default function ChatMessage({ message, onSuggestionClick }: ChatMessageProps) {
  const { user: authUser, userData } = useAuth();
  const isUser = message.role === 'user';
  const isBot = message.role === 'bot';
  const isSystem = message.role === 'system';

  const time = new Date(message.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isSystem) {
    return (
      <div className="text-center text-xs text-muted-foreground my-4 flex items-center justify-center gap-2 px-4 py-2 bg-card rounded-lg max-w-sm mx-auto shadow-sm">
        <AlertTriangle className="h-4 w-4 shrink-0 text-yellow-500" />
        <span className="leading-snug">{message.content}</span>
      </div>
    );
  }

  const getInitials = (email: string | null | undefined) => {
    if (!email) return <User />;
    return email.charAt(0).toUpperCase();
  }
  
  const imageToDisplay = message.image || message.generatedImage;
  const userAvatarToShow = userData?.photoDataUrl || authUser?.photoURL;

  const handleDownload = () => {
    if (!imageToDisplay) return;
    const link = document.createElement('a');
    link.href = imageToDisplay;
    const fileName = `gambar-${new Date().toISOString()}.png`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div
      className={cn(
        'flex items-start gap-4 w-full',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <Avatar className="h-10 w-10 shrink-0 shadow-sm border-2 border-border">
           <AvatarFallback className="bg-primary text-primary-foreground">
            <AppLogo className="h-6 w-6" />
          </AvatarFallback>
        </Avatar>
      )}

      <div className={cn("flex flex-col gap-2 max-w-[85%] sm:max-w-[75%]", isUser ? 'items-end' : 'items-start')}>
        {imageToDisplay && !message.isLoadingImage && (
          <Dialog>
            <DialogTrigger asChild>
              <div className="relative w-64 h-64 rounded-xl overflow-hidden border shadow-md cursor-pointer hover:opacity-80 transition-opacity">
                  <Image src={imageToDisplay} alt="Gambar dalam obrolan" layout="fill" objectFit="cover" />
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-0 border-0 bg-transparent shadow-none">
                <DialogTitle className="sr-only">Pratinjau Gambar</DialogTitle>
                <DialogDescription className="sr-only">Tampilan pratinjau untuk gambar yang dikirim dalam obrolan.</DialogDescription>
                <div className="relative group aspect-square">
                    <Image src={imageToDisplay} alt="Pratinjau gambar" layout="fill" objectFit="contain" />
                    <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="icon" onClick={handleDownload} title="Unduh Gambar" className="bg-black/50 hover:bg-black/70 backdrop-blur-sm h-10 w-10">
                            <Download className="h-5 w-5 text-white" />
                        </Button>
                        <DialogClose asChild>
                            <Button size="icon" title="Tutup" className="bg-black/50 hover:bg-black/70 backdrop-blur-sm h-10 w-10">
                                <Wand2 className="h-5 w-5 text-white" />
                            </Button>
                        </DialogClose>
                    </div>
                </div>
            </DialogContent>
          </Dialog>
        )}
        {message.content && (
           <div className={cn(
              'relative group',
              message.isLoadingImage && 'w-64'
            )}>
                <div
                    className={cn(
                    'px-4 py-3 rounded-2xl shadow-sm text-sm whitespace-pre-wrap',
                    isUser 
                      ? 'bg-primary text-primary-foreground rounded-br-lg' 
                      : 'bg-card text-card-foreground rounded-bl-lg border'
                    )}
                >
                    <ReactMarkdown
                        className="prose prose-sm dark:prose-invert max-w-none break-words"
                        remarkPlugins={[remarkGfm]}
                        components={{
                            code: CodeBlock,
                            p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                        }}
                    >
                        {message.content}
                    </ReactMarkdown>
                </div>
                {isUser && message.sentiment && !message.image && (
                    <div className="absolute -bottom-3 -left-3 p-1 bg-background backdrop-blur-sm rounded-full border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        <SentimentIcon sentiment={message.sentiment} />
                    </div>
                )}
            </div>
        )}
         {isBot && message.isLoadingImage && (
            <div className={cn('bg-card p-3 rounded-2xl border', isUser ? 'rounded-br-lg' : 'rounded-bl-lg')}>
                <p className='text-sm text-muted-foreground mb-2 px-1'>{message.content}</p>
                 <div className="relative w-60 h-60">
                    <Skeleton className="w-full h-full rounded-lg" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10">
                        <Loader2 className="h-8 w-8 animate-spin text-primary-foreground/50" />
                        <span className="text-xs text-primary-foreground/50 mt-2">Sedang membuat gambar...</span>
                    </div>
                </div>
            </div>
        )}
         {isBot && message.suggestion && (
            <Button variant="outline" size="sm" className="mt-1 bg-card hover:bg-secondary/80 h-auto py-1.5 px-3" onClick={() => onSuggestionClick(message.suggestion!)}>
                <Wand2 className="mr-2 h-4 w-4 text-primary" />
                <span className="truncate">Coba: "{message.suggestion.length > 40 ? message.suggestion.substring(0, 40) + '...' : message.suggestion}"</span>
            </Button>
        )}

        <time className={cn('text-xs text-muted-foreground/80 px-1', isUser ? 'pr-2' : 'pl-2')}>
            {time}
        </time>
      </div>
      
      {isUser && (
        <Avatar className="h-10 w-10 shrink-0 shadow-sm border-2 border-primary/50">
            <AvatarImage src={userAvatarToShow || undefined} alt={authUser?.email || 'Pengguna'} />
            <AvatarFallback className="bg-card font-semibold">
              {getInitials(authUser?.email)}
            </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
