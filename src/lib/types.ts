import { Timestamp } from "firebase/firestore";

export interface Message {
    id: string;
    role: 'user' | 'bot' | 'system';
    content: string;
    createdAt: Date;
    image?: string; 
    generatedImage?: string;
    suggestion?: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
    isLoadingImage?: boolean;
    isEdit?: boolean;
}

export interface Chat {
    id: string;
    title: string;
    createdAt: Date;
}
