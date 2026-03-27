import { bookingRepository } from './booking.repository';
import { acquireLock, releaseLock } from '../../lib/redis';

export class BookingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingError';
  }
}

export const bookingService = {
  bookSeats: async (userId: string, showId: string, seatIds: string[]) => {
    if (!seatIds.length) throw new BookingError("No seats selected");

    // 1. Sort seat IDs to prevent distributed deadlocks if multiple users pick overlapping seats
    const sortedSeats = [...seatIds].sort();
    const acquiredLocks: string[] = [];

    try {
      // 2. Acquire Redis Locks for all seats
      for (const seatId of sortedSeats) {
        const lockKey = `lock:show:${showId}:seat:${seatId}`;
        const locked = await acquireLock(lockKey, 30); // 30 seconds lock
        if (!locked) {
          throw new BookingError(`Seat ${seatId} is currently being booked by someone else. Please try again.`);
        }
        acquiredLocks.push(lockKey);
      }

      // 3. Calculate total price (simplified logic)
      const show = await bookingRepository.getShowById(showId);
      if (!show) throw new BookingError("Show not found");
      
      const seats = await bookingRepository.getSeatsByIds(seatIds);
      if (seats.length !== seatIds.length) throw new BookingError("Some seats are invalid");

      const basePrice = parseFloat(show.price as any);
      let totalAmount = 0;
      for (const seat of seats) {
        // Example: Premium seats cost +50%
        const multiplier = seat.type === 'PREMIUM' ? 1.5 : (seat.type === 'VIP' ? 2 : 1);
        totalAmount += basePrice * multiplier;
      }

      // 4. Execute DB Transaction
      // The DB unique constraint (showId, seatId) acts as the ultimate source of truth preventing double bookings
      const booking = await bookingRepository.createBookingWithTickets(userId, showId, seatIds, totalAmount);
      
      return booking;

    } catch (error: any) {
      if (error?.code === '23505') { // PostgreSQL unique violation code
        throw new BookingError("One or more selected seats have already been booked.");
      }
      throw error;
    } finally {
      // 5. Always release the locks that we successfully acquired!
      for (const lockKey of acquiredLocks) {
        await releaseLock(lockKey).catch(console.error);
      }
    }
  }
};
