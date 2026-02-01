// import
import { model, Schema } from "mongoose";

// typescript interface
export interface IUser extends Document {
    username: string;
    password: string;
    isBrainShared: boolean,
    shareLink?: string
};

// export -> So other files can use this type, by import { IUser } from "./models/user.model";

// IUser -> Interface for User

// extends -> extends means “inherit properties from”
// This means:
// IUser has everything Document has
// PLUS username and password

// What is Document and why use it?
// Document comes from Mongoose.
// import { Document } from "mongoose";
// Mongoose documents automatically have:
// _id
// save()
// createdAt
// updatedAt
// many internal methods

// 6️⃣ Why not skip Document?

// You can, but then TS becomes useless:
// UserModel.findOne() // returns any 😐
// With Document:
// UserModel.findOne() // returns IUser | null 😍

// define
const userSchema = new Schema<IUser> (

    {
        username : {
            type: String,
            unique: true,
            required: true,
        },

        password : {
            type: String,
            required: true,
        },

        isBrainShared: {
            type: Boolean,
            default: false,
        },

        shareLink: {
            type: String,
            unique: true,
            sparse: true, // allows null values
        }

    }, { timestamps: true}
)

// export
export const User = model<IUser>("User", userSchema);
// User (name after export const) is the actual name by which schema modal is exporting.
// export interface IUser extends Document = “A typed MongoDB user document that I can safely use everywhere.”