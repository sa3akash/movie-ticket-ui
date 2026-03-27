import { treaty } from '@elysiajs/eden';
import type { App } from '@/server/app';

// In production, ensure this points to the fully qualified domain or is relative
// If executing on the client, Eden can default to relative paths if configured, 
// but often standard Next.js uses localhost:3000 down locally.
const url = typeof window === 'undefined' ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000' : '';

export const api = treaty<App>(url);
