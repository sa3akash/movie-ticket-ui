import { Elysia, t } from 'elysia';
import { bookingService } from './booking.service';
import { authMiddleware } from '../../middlewares/auth.middleware';

export const bookingController = new Elysia({ prefix: '/booking' })
  .use(authMiddleware)
  .guard({ isSignIn: true })
  .post('/', async ({ body, user, error }) => {
    try {
      const { showId, seatIds, userId } = body as any;
      const booking = await bookingService.bookSeats(userId, showId, seatIds);
      return { success: true, booking };
    } catch (e: any) {
      if (e.name === 'BookingError') {
        return error(400, { success: false, message: e.message });
      }
      console.error(e);
      return error(500, { success: false, message: "Internal server error" });
    }
  }, {
    body: t.Object({
      showId: t.String(),
      userId: t.String(),
      seatIds: t.Array(t.String())
    })
  });
