import { model, Schema, Types } from "mongoose";
export type contentType = "document" | "tweet" | "youtube" | "link";

interface IContent {
    userId: Types.ObjectId;
    type: contentType;
    link: string;
    title: string;
    tags: string[];
}

const contentSchema = new Schema<IContent> (
    {
        userId:{
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        type: {
            type: String,
            enum: ["document", "tweet", "youtube", "link"],
            required: true,
        },
        link: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        tags: {
            type: [String], //new way to write array of objects
            default: [],
        },

    }
)

export const Content = model<IContent>("Content", contentSchema);