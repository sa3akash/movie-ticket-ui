import { db } from '../../db';
import { theaters, movies, screens, seats, shows } from '../../db/schema';
import { eq } from 'drizzle-orm';

export const adminRepository = {
  createTheater: async (data: typeof theaters.$inferInsert) => {
    return db.insert(theaters).values(data).returning();
  },
  
  createMovie: async (data: typeof movies.$inferInsert) => {
    return db.insert(movies).values(data).returning();
  },
  
  createScreen: async (data: typeof screens.$inferInsert) => {
    return db.insert(screens).values(data).returning();
  },
  
  createSeatsBulk: async (data: (typeof seats.$inferInsert)[]) => {
    return db.insert(seats).values(data).returning();
  },
  
  createShow: async (data: typeof shows.$inferInsert) => {
    return db.insert(shows).values(data).returning();
  },
  
  getTheaterById: async (id: string) => {
    const res = await db.select().from(theaters).where(eq(theaters.id, id));
    return res[0];
  }
};
