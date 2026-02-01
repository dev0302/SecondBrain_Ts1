import type { jwtPayloadSchema } from "../server/src/middlewares/AuthZ.ts";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayloadType;
    }
  }
}
