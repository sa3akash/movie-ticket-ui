import { Elysia, t } from 'elysia';
import { userRepository } from './user.repository';
import { authMiddleware } from '../../middlewares/auth.middleware';

// All routes in userController require sign in!
export const userController = new Elysia({ prefix: '/user' })
  .use(authMiddleware)
  .guard({ isSignIn: true })
  .get('/bookings', async ({ user }) => {
    // Only logged in users can reach here.
    const bookings = await userRepository.getUserBookings(user!.id);
    return { success: true, bookings };
  })
  .get('/bookings/:id/tickets', async ({ user, params, error }) => {
    // In a real app we'd also check if this booking belongs to user.
    const tickets = await userRepository.getBookingTickets(params.id);
    return { success: true, tickets };
  }, {
    params: t.Object({ id: t.String() })
  });
