import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // In development and production, requests to /api/auth will go through 
  // Next.js rewrites/proxies to the Express backend.
  baseURL: typeof window !== "undefined" ? window.location.origin : undefined
});

export const { signIn, signUp, signOut, useSession } = authClient;
