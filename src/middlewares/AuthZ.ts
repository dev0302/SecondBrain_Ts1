import type { Request, Response, NextFunction } from "express";
import {z} from "zod";
import jwt, { type JwtPayload } from "jsonwebtoken";

// 1. zod schema
export const jwtPayloadSchema = z.object({
    id: z.string(),
    username: z.string().min(2),

    // added automatically by jwt
    iat: z.number().optional(),
    exp: z.number().optional()
})

// 2. infer TypeScript type from Zod schema(sync)
export type JwtPayloadType = z.infer<typeof jwtPayloadSchema>;

// 3. authz controller
export const auth = async( req: Request, res: Response, next: NextFunction ) => {

    // here next is 3rd parameter in defining the middleware, it is used for calling the next middleware function after this one (they are called in order).
    try {

        // extract jwt token (many differ methods)
        // const token = req.body.token; // Method-->1
        const token = req.cookies.Token || req.headers.authorization?.split(" ")[1]; // Method-->2
        // const token = req.header("Authorization").replace("Bearer ","");  //Method-3

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Missing token",
            });
        }
        console.log("Token found successfully");

        let decode: JwtPayload;

        try {
                    
            // jwt.verify(token, secret) --> verifies the token signature, checks expiration, return decoded data only if token is valid and trusted
            decode = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;

            // console.log(decode); //to see decode data

        } catch (error: any) {
            return res.status(401).json({
                success:false,
                message:"Invalid or Expired token.",
                error:error.message
            });
        }

        // ✅ Zod validation (ONLY username + userId)
        const parsed = jwtPayloadSchema.safeParse(decode);

        if (!parsed.success) {
            return res.status(401).json({
                success: false,
                message: "Invalid token payload",
                errors: parsed.error,
            });
        }

        //is attaching the decoded token data to the req object, which will be available to the next middleware or route handler.
        // it will create new 'user' key in req object.
        req.user = parsed.data; // strongly typed now

        next(); //shifting to next middleware

    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: "Auth middleware failed",
            error: error.message,
        });
    }

}