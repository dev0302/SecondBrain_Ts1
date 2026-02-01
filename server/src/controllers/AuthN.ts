// 0. Imports
import type { Request, Response } from "express";
import {z} from "zod";
import { User } from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";

// 1. Zod Schema (Runtime Validation)
const signupSchema = z.object({
    username: z.string().min(2, "Username must be at least 2 characters"),
    password: z.string().min(2, "Password must be at least 2 characters"),
});

// 2. Infer TypeScript type from Zod schema(sync)
type SignupBody = z.infer<typeof signupSchema>

// 3. Signup Controller
// Request<
//   Params,
//   ResponseBody,
//   RequestBody,
//   QueryParams
// >

export const signup = async ( req: Request<{},{},SignupBody>, res: Response) => {

    try {

        // 1. parse data
        const parsedData = signupSchema.safeParse(req.body);

        // 2. handle it
        if (!parsedData.success) {
                return res.status(400).json({
                message: "Invalid input",
                errors: parsedData.error.issues //best to receive response 
            });
        }

        // 3. fetch data now
        const {username, password} = parsedData.data;

        // 4. check if user exists
        const existingUser = await User.findOne({ username });

        // 5. validate it
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists",
            });
        }

        // 6. now hash password
        let hashedPassword: string;

        // 7. validate it now
        try {
            hashedPassword = await bcrypt.hash(password, 10);
            
        } catch (error: unknown) {
            return res.status(500).json({
                success: false,
                message: "Failed to hash password",
            });
        }

        let user;
        // 8. now create user in db
        try {
            user = await User.create({
                username: username,
                password: hashedPassword
            })

        } catch (error: unknown) {
            return res.status(500).json({
                success: false,
                message: "Failed to create user",
            });
        }

        // 9. now finally return success response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });


        
    } catch (error) {

        console.error("Signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
        
    }

} 


// signin -------------------------------------

// 1. Zod Schema (Runtime Validation)
const signinSchema = z.object({
    username: z.string().min(2, "Username must be at least 2 characters"),
    password: z.string().min(2, "Password must be at least 2 characters"),
});

// 2. Infer TypeScript type from Zod schema(sync)
type SigninBody = z.infer<typeof signinSchema>

export const signin = async ( req: Request<{},{},SigninBody>, res: Response) => {

    try {

        // 1. parse data
        const parsedData = signinSchema.safeParse(req.body);

        // 2. handle it
        if (!parsedData.success) {
                return res.status(400).json({
                message: "Invalid input",
                errors: parsedData.error.issues //best to receive response 
            });
        }

        // 3. fetch data now
        const {username, password} = parsedData.data;

        // 4. check if user exists
        const user = await User.findOne({ username });

        // 5. validate it
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not registered",
            });
        }

        // 6. if yes not verify it
        if(await bcrypt.compare(password, user.password)){
            // if password match
            // ab bc cookies bnao baithke
            // creating jwt token

            const payload = {
                id: user._id,
                username: user.username
            }

            let token = jwt.sign(payload, process.env.JWT_SECRET as string,{expiresIn:"1y"});

            const { password: password_, ...safeUser } = user.toObject();// Convert to plain JS object
            // ...safeUser so that password vapis na jaye res mei
            const responseUser = {
                ...safeUser,
                token,
            };

            // 2. creating cookies
            const options = {
                expires : new Date (Date.now() + 3 * 24 * 60 * 60 * 1000), //in ms

                httpOnly:true, //This makes the cookie inaccessible to JavaScript on the client (e.g., document.cookie).

                secure: false
            }
            // cookie = (cookie ka naam, cookie ka data, options);
            res.cookie("token", token, options).status(200).json({
                success:true,
                responseUser,
                message:"User logged in successfully."   
            })

        } else {
            // password do not match
            return res.status(401).json({
                success:false,
                message:"Password Incorrect.",
            });
        }

        
    } catch (error) {

        console.error("Signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
        
    }

} 