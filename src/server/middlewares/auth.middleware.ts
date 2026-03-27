import { Elysia } from 'elysia';
import { auth } from '../lib/auth';

export const authMiddleware = new Elysia({ name: 'auth-middleware' })
  .derive(async ({ request, error }) => {
    try {
      // Better auth hook to parse the session from standard Web Request headers
      const sessionInfo = await auth.api.getSession({
        headers: request.headers
      });
      
      if (!sessionInfo || !sessionInfo.user) {
        return { user: null, session: null };
      }
      
      return { 
        user: sessionInfo.user,
        session: sessionInfo.session
      };
    } catch {
      return { user: null, session: null };
    }
  })
  .macro(({ isSignIn }) => ({
    // Custom guard: ensure user is signed in
    async beforeHandle({ user, error }) {
      if (isSignIn && (!user)) {
        return error(401, { success: false, message: 'Unauthorized. Please sign in.' });
      }
    }
  }))
  .macro(({ isAdmin }) => ({
    // Custom guard: ensure user is an Admin
    // For this example, we assume we either have a role in the DB or we check emails
    async beforeHandle({ user, error }) {
      if (isAdmin) {
         if (!user) return error(401, { success: false, message: 'Unauthorized' });
         // We check if their email is an admin email or if we joined the DB role.
         // Better auth supports plugins for role. We will accept specific admin emails for now,
         // or if the user record contains `role` but better-auth default user doesn't.
         // Let's assume the user email must contain 'admin' for demo purposes.
         if (!user.email.includes('admin')) {
             return error(403, { success: false, message: 'Forbidden: Admin access required.' });
         }
      }
    }
  }));
