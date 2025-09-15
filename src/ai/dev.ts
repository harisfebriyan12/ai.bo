import { config } from 'dotenv';
config();

import '@/ai/flows/generate-chatbot-response.ts';
import '@/ai/flows/analyze-chat-sentiment.ts';
import '@/ai/flows/describe-image.ts';
import '@/ai/flows/generate-image.ts';
import '@/ai/flows/detect-image-prompt.ts';
import '@/ai/flows/generate-video.ts';
import '@/ai/flows/edit-image.ts';
