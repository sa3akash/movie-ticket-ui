import { Elysia, t } from 'elysia';
import { adminRepository } from './admin.repository';
import { authMiddleware } from '../../middlewares/auth.middleware';

export const adminController = new Elysia({ prefix: '/admin' })
  .use(authMiddleware)
  .guard({ isAdmin: true })
  .post('/theater', async ({ body }) => {
    const result = await adminRepository.createTheater(body as any);
    return { success: true, data: result[0] };
  }, {
    body: t.Object({
      name: t.String(),
      location: t.String(),
    })
  })
  
  .post('/movie', async ({ body }) => {
    const result = await adminRepository.createMovie({
      ...body,
      releaseDate: new Date(body.releaseDate)
    } as any);
    return { success: true, data: result[0] };
  }, {
    body: t.Object({
      title: t.String(),
      description: t.String(),
      releaseDate: t.String(),
      durationMinutes: t.Number(),
      posterUrl: t.Optional(t.String()),
    })
  })
  
  .post('/screen', async ({ body }) => {
    const result = await adminRepository.createScreen(body as any);
    return { success: true, data: result[0] };
  }, {
    body: t.Object({
      theaterId: t.String(),
      name: t.String(),
      capacity: t.Number(),
    })
  })
  
  .post('/screen/:screenId/seats', async ({ params, body }) => {
    const { seats } = body as any;
    
    const seatsToInsert = seats.map((seat: any) => ({
      screenId: params.screenId,
      row: seat.rowLabel,
      number: seat.colNumber,
      name: seat.name,
      type: seat.type,
      capacity: seat.capacity,
      x: seat.x.toString(),
      y: seat.y.toString(),
      isAccessible: seat.isAccessible,
      rotation: seat.rotation.toString(),
      sectionId: seat.sectionId,
      price: seat.price ? seat.price.toString() : null // Added price mapping if it exists
    }));
    
    // In a real app we'd clear previous seats for this screen.
    const result = await adminRepository.createSeatsBulk(seatsToInsert as any);
    return { success: true, count: result.length };
  }, {
    params: t.Object({
      screenId: t.String(),
    }),
    body: t.Object({
      seats: t.Array(
        t.Object({
          rowLabel: t.String(),
          colNumber: t.Number(),
          name: t.String(),
          type: t.String(),
          capacity: t.Number(),
          x: t.Number(),
          y: t.Number(),
          isAccessible: t.Boolean(),
          rotation: t.Number(),
          sectionId: t.Union([t.String(), t.Null()]),
          price: t.Optional(t.Number())
        })
      )
    })
  })
  
  .post('/show', async ({ body }) => {
    const result = await adminRepository.createShow({
      ...body,
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
      price: body.price.toString()
    } as any);
    return { success: true, data: result[0] };
  }, {
    body: t.Object({
      movieId: t.String(),
      screenId: t.String(),
      startTime: t.String(),
      endTime: t.String(),
      price: t.Number()
    })
  });
