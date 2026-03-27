import { db } from '../../db';
import { movies, theaters, shows, screens, seats, tickets } from '../../db/schema';
import { eq, and, gte } from 'drizzle-orm';
import { redis } from '../../lib/redis';

export const publicRepository = {
  getMovies: async () => {
    return await db.select().from(movies);
  },
  
  getMovieById: async (id: string) => {
    const res = await db.select().from(movies).where(eq(movies.id, id));
    return res[0];
  },

  getTheaters: async () => {
    return await db.select().from(theaters);
  },

  getShows: async (movieId?: string) => {
    let query = db.select({
      id: shows.id,
      startTime: shows.startTime,
      endTime: shows.endTime,
      price: shows.price,
      movie: movies,
      screen: screens,
      theater: theaters
    }).from(shows)
      .innerJoin(movies, eq(shows.movieId, movies.id))
      .innerJoin(screens, eq(shows.screenId, screens.id))
      .innerJoin(theaters, eq(screens.theaterId, theaters.id));
      
    // Basic filter implementation
    // Ideally we would add where(eq(shows.movieId, movieId)) dynamically
    const results = await query;
    if (movieId) {
       return results.filter(r => r.movie.id === movieId);
    }
    return results;
  },

  getShowSeats: async (showId: string) => {
    // 1. Get the show to find its screenId
    const res = await db.select().from(shows).where(eq(shows.id, showId));
    const show = res[0];
    if (!show) throw new Error("Show not found");

    // 2. Get all physical seats for this screen
    const allSeats = await db.select().from(seats).where(eq(seats.screenId, show.screenId));

    // 3. Get all booked tickets for this explicit show
    const bookedTickets = await db.select().from(tickets).where(eq(tickets.showId, showId));
    const bookedSeatIds = new Set(bookedTickets.map(t => t.seatId));

    // 4. Map them out with live Redis Lock checks
    const mappedSeats = [];
    for (const seat of allSeats) {
        let status = 'AVAILABLE';
        
        if (bookedSeatIds.has(seat.id)) {
            status = 'BOOKED';
        } else {
            // Check Redis for active locks (users currently in the checkout flow)
            try {
                const lockKey = `lock:show:${showId}:seat:${seat.id}`;
                const isLocked = await redis.get(lockKey);
                if (isLocked) {
                    status = 'LOCKED';
                }
            } catch (e) {
                // Redis offline, assume available for DB to handle
            }
        }

        mappedSeats.push({
            ...seat,
            status // AVAILABLE | BOOKED | LOCKED
        });
    }

    return mappedSeats;
  }
};
