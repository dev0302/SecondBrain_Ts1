import type { Request, Response } from "express";
import {z} from "zod";
import { User } from "../models/User.js";
import crypto from "crypto"; //no install needed
import { Content } from "../models/Content.js";

// 1. zod schema
const shareBrainSchema = z.object({
    share: z.boolean(),
});

// 2. infer type
type shareBrainBody = z.infer<typeof shareBrainSchema>;

// SHARE BRAIN DISABLE OR ENABLE CONTROLLER AND GENERATE LINK ------------------------------------

// 3. controller
export const shareBrain = async(req:Request<{},{},shareBrainBody>, res:Response) => {

    try {

        // 1. validate input
        const parsed = shareBrainSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid input",
                errors: parsed.error.issues,
            });
        }

        // 2. fetch data
        const {share} = parsed.data;

        // 3. find user id from authZ
        const userId = req.user.id;

        // 4. Disable sharing (if comes false)
        if (!share) {
            await User.findByIdAndUpdate(userId, {
                isBrainShared: false,
                shareLink: null,
            });

            return res.status(200).json({
                success: true,
                message: "Brain sharing disabled",
            });
        }

        // 5. otherwise true, so geneare link
        const shareLink = crypto.randomBytes(16).toString("hex");

        await User.findByIdAndUpdate(userId, {
            isBrainShared: true,
            shareLink,
        });

        return res.status(200).json({
            success: true,
            link: `/api/v1/brain/${shareLink}`,
        });

    } catch (error) {
        console.error("Share brain error:", error);

        return res.status(500).json({
        success: false,
        message: "Internal server error",
        });
    }

}


// FETCH SHARED BRAIN -------------------------------
export const getSharedBrain = async(req: Request<{ shareLink: string }>,
  res: Response) => { //req coming from params ie first {}

    try {

        // 1. fetch shareLink from url paramater
        const {shareLink} = req.params;

        // 2. find user by shareLink
        const user = await User.findOne({
            shareLink,
            isBrainShared: true,
        })

        // 3. validate
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Invalid or disabled share link",
            });
        }

        // 4. fetch only public content
        const content = await Content.find({
            userId: user._id
        }).select("type link title tags");
        
        
        // 5. Send response
        return res.status(200).json({
            username: user.username,
            content,
        });

    } catch (error) {
        console.error("Get shared brain error:", error);

        return res.status(500).json({
        success: false,
        message: "Internal server error",
        });
    }
    
  }