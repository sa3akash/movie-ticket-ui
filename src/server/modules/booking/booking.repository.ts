import { db } from '../../db';
import { bookings, tickets, shows, seats } from '../../db/schema';
import { eq, inArray, and } from 'drizzle-orm';

export const bookingRepository = {
  createBookingWithTickets: async (userId: string, showId: string, seatIds: string[], totalAmount: number) => {
    // We use a database transaction to ensure atomicity
    return await db.transaction(async (tx) => {
      // 1. Create the booking record
      const [booking] = await tx.insert(bookings).values({
        userId,
        showId,
        totalAmount: totalAmount.toString(),
        status: 'CONFIRMED'
      }).returning();

      // 2. Prepare the tickets to insert
      // Let's assume price per ticket is evenly distributed or just a fixed base for now
      // In a real app we'd fetch the exact seat and show price, but we trust the totalAmount for now
      const ticketPrice = (totalAmount / seatIds.length).toString();
      
      const ticketsData = seatIds.map(seatId => ({
        bookingId: booking.id,
        showId,
        seatId,
        price: ticketPrice
      }));

      // 3. Insert tickets. If the DB's unique constraint (showId, seatId) is violated, 
      // this will throw an error and rollback the transaction automatically!
      await tx.insert(tickets).values(ticketsData);

      return booking;
    });
  },
  
  getShowById: async (showId: string) => {
    const res = await db.select().from(shows).where(eq(shows.id, showId));
    return res[0];
  },
  
  getSeatsByIds: async (seatIds: string[]) => {
    return await db.select().from(seats).where(inArray(seats.id, seatIds));
  }
};
