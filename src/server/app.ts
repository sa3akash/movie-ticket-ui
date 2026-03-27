import { Elysia, t } from "elysia";
import { adminController } from "./modules/admin/admin.controller";
import { bookingController } from "./modules/booking/booking.controller";
import { publicController } from "./modules/public/public.controller";
import { userController } from "./modules/user/user.controller";
import { betterAuthView } from "./modules/auth";

export const app = new Elysia({ prefix: "/api" })
  .get("/", "Hello Nextjs")
  .all("/auth/*", betterAuthView)
  .use(publicController)
  .use(userController)
  .use(adminController)
  .use(bookingController);

export type App = typeof app;
