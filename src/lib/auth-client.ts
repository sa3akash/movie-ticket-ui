import { createAuthClient } from "better-auth/react";

const url = typeof window === 'undefined' ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000' : '';

export const authClient = createAuthClient({
  baseURL: url
});

export const { signIn, signUp, useSession } = authClient;
