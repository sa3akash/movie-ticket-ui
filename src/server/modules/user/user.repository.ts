import { db } from '../../db';
import { bookings, tickets, shows, movies } from '../../db/schema';
import { eq } from 'drizzle-orm';

export const userRepository = {
  getUserBookings: async (userId: string) => {
    // Advanced relational query: get user's bookings, joined with shows and movies
    const userBookings = await db.select({
      bookingId: bookings.id,
      totalAmount: bookings.totalAmount,
      status: bookings.status,
      createdAt: bookings.createdAt,
      showStartTime: shows.startTime,
      movieTitle: movies.title
    })
    .from(bookings)
    .innerJoin(shows, eq(bookings.showId, shows.id))
    .innerJoin(movies, eq(shows.movieId, movies.id))
    .where(eq(bookings.userId, userId));
    
    return userBookings;
  },

  getBookingTickets: async (bookingId: string) => {
    return await db.select().from(tickets).where(eq(tickets.bookingId, bookingId));
  }
};
