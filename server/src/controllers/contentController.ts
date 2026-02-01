import type { Request, Response } from "express";
import {z} from "zod";
import { Content } from "../models/Content.js";



// Create content schema
const createContentSchema = z.object({
    type: z.enum(["document", "tweet", "youtube", "link"]),
    link: z.url({ message: "Invalid URL" }),
    title: z.string().min(1, "Title is required"),
    tags: z.array(z.string()).optional(),
})


// infering types
export type CreateContentBody = z.infer<typeof createContentSchema>;

// createContent Controller
export const createContent = async ( req: Request<{},{},CreateContentBody>, res: Response ) => {

    try {
        // 1. parse data
        const parsedData = createContentSchema.safeParse(req.body);

        // 2. handle it
        if (!parsedData.success) {
                return res.status(400).json({
                message: "Invalid input",
                errors: parsedData.error.issues //best to receive response 
            });
        }

        // 3. fetch data now
        const { type, link, title, tags = [] } = parsedData.data;

        // 4. get userId from auth middleware
        const userId = (req as any).user.id;

        // 5. create content
        let content;
        try {
            content = await Content.create({
                userId,
                type,
                link,
                title,
                tags,
            })

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Failed to create content",
            });
        }

        // 6. return success response
        return res.status(201).json({
            success: true,
            message: "Content created successfully",
            data: content,
        });

    } catch (error) {
        console.error("Create content error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
}


// getContent Controller ----------------------

// 1. zod schema
// export const getContentSchema = createContentSchema.extend({
//     id: z.string().min(1, "Content ID is required"),
// });

//2. infer type
// export type getContentQuery = z.infer<typeof getContentSchema>;

// 3. controlller
export const getContent = async( req:Request<{},{},{},{}>, res:Response ) => {

    try {

        // 1. Validate query params
        
        // const parsedQuery = getContentSchema.safeParse(req.query);
        // console.log(parsedQuery);
        

        //  if (!parsedQuery.success) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Invalid query parameters",
        //         errors: parsedQuery.error.issues,
        //     });
        // }

        // fethc userid
        const userId = req.user.id;

        const query: any = { userId };

        // search in db
         const contents = await Content.find(query).sort({ createdAt: -1 }).populate("userId", "username");

        return res.status(201).json({
            success: true,
            message: "Content fetched successfully",
            data: contents,
        });

    } catch (error) {

        console.error("get content error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }

}


// delete controller ------------------------------------

// 1. DELETE content schema
export const deleteContentSchema = z.object({
  contentId: z.string().min(1, "Content ID is required"),
});

// 2. infer typr
export type DeleteContentBody = z.infer<typeof deleteContentSchema>;

// 3. controller
export const deleteContent = async(req:Request<{},{},DeleteContentBody>, res: Response) => {
    
    try {

        // 1. Parse Data
        const parsedData = deleteContentSchema.safeParse(req.body);

        // 2. handle invalid input
        if (!parsedData.success) {
            return res.status(400).json({
                message: "Invalid input",
                errors: parsedData.error.issues,
            });
        }

        // 3. fetch data
        const {contentId} = parsedData.data;
        const userId = req.user.id;

        // 4. find content
        const content = await Content.findById(contentId);

        // 5. validate ownership
        if (!content) {
            return res.status(404).json({
                success: false,
                message: "Content not found",
            });
        }

        if (content.userId.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this content",
            });
        }

        // 6. delete content
        await content.deleteOne();

        // 7. return success
        return res.status(200).json({
            success: true,
            message: "Content deleted successfully",
        });

    } catch (error) {
        console.error("Delete content error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }

}


