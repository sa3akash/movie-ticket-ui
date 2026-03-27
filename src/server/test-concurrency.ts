import { db } from './db';
import { users, theaters, screens, movies, shows, seats, tickets } from './db/schema';
import { bookingService } from './modules/booking/booking.service';
import { eq } from 'drizzle-orm';

async function runConcurrencyTest() {
  console.log("--> Setting up test data...");
  const [user1] = await db.insert(users).values({ name: 'User 1', email: 'user1@test.com' }).returning().onConflictDoNothing();
  const [user2] = await db.insert(users).values({ name: 'User 2', email: 'user2@test.com' }).returning().onConflictDoNothing();
  const testUser = user1 || (await db.select().from(users).limit(1))[0];
  
  const [theater] = await db.insert(theaters).values({ name: 'Test Theater', location: 'Test Location' }).returning();
  const [screen] = await db.insert(screens).values({ theaterId: theater.id, name: 'Screen 1', capacity: 100 }).returning();
  const [movie] = await db.insert(movies).values({ title: 'Test Movie', durationMinutes: 120, releaseDate: new Date() }).returning();
  const [show] = await db.insert(shows).values({ 
    movieId: movie.id, screenId: screen.id, startTime: new Date(), endTime: new Date(Date.now() + 120 * 60000), price: '10.00' 
  }).returning();
  
  const [seat] = await db.insert(seats).values({ screenId: screen.id, row: 'A', number: 1, type: 'STANDARD' }).returning();

  console.log(`--> Created Show ${show.id} and Seat ${seat.id}`);
  console.log("--> Firing 50 concurrent booking requests for the exact SAME seat...");

  let successCount = 0;
  let failCount = 0;

  const promises = [];
  for (let i = 0; i < 50; i++) {
    promises.push(
      bookingService.bookSeats(testUser.id, show.id, [seat.id])
        .then(() => { successCount++; })
        .catch((e) => {
          if (e.name === 'BookingError') failCount++;
          else console.error("Unexpected error:", e);
        })
    );
  }

  await Promise.all(promises);

  console.log("==========================================");
  console.log(`Test Results`);
  console.log(`Successful Bookings: ${successCount}`);
  console.log(`Failed (Rejected) Bookings: ${failCount}`);
  console.log("==========================================");
  
  // Verify tickets table
  const ticketList = await db.select().from(tickets).where(eq(tickets.showId, show.id));
  console.log(`Tickets in DB for this show: ${ticketList.length}`);

  if (successCount === 1 && failCount === 49 && ticketList.length === 1) {
    console.log("✅ PERFECT: System successfully prevented double bookings at high concurrency!");
  } else {
    console.log("❌ FAILURE: Double booking occurred or locking failed.");
  }
  process.exit(0);
}

runConcurrencyTest().catch(console.error);
