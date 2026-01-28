import type { jwtPayloadSchema } from "../src/middlewares/AuthZ.ts";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayloadType;
    }
  }
}
