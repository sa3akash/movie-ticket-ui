import { Elysia, t } from 'elysia';
import { publicRepository } from './public.repository';

export const publicController = new Elysia({ prefix: '/public' })
  .get('/movies', async () => {
    const movies = await publicRepository.getMovies();
    return { success: true, movies };
  })
  
  .get('/movies/:id', async ({ params, error }) => {
    const movie = await publicRepository.getMovieById(params.id);
    if (!movie) return error(404, { success: false, message: 'Movie not found' });
    return { success: true, movie };
  }, {
    params: t.Object({ id: t.String() })
  })

  .get('/theaters', async () => {
    const theaters = await publicRepository.getTheaters();
    return { success: true, theaters };
  })

  .get('/shows', async ({ query }) => {
    // optional movieId filter
    const shows = await publicRepository.getShows(query?.movieId);
    return { success: true, shows };
  }, {
    query: t.Optional(t.Object({
      movieId: t.Optional(t.String())
    }))
  })

  .get('/shows/:id/seats', async ({ params, error }) => {
    try {
      const seats = await publicRepository.getShowSeats(params.id);
      return { success: true, seats };
    } catch (e: any) {
      return error(400, { success: false, message: e.message });
    }
  }, {
    params: t.Object({ id: t.String() })
  });
