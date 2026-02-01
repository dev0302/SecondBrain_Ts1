import mongoose from "mongoose";
import "dotenv/config";

const dbConnect = (): void => { 
    // console.log(process.env.DATABASE_URL);
    
    mongoose.connect(process.env.DATABASE_URL as string)

    .then( ()=>{
        console.log("DB Connected Successfully."); 
    } )

    .catch( (error:unknown): void => {
        console.log("Issue in DB connection");

        // Proper error handling for TypeScript
        // Never trust what you catch.
        // Always verify it’s an Error.
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error(error);
        }

        // Exit process if DB connection fails
        process.exit(1);

    } );
}

export default dbConnect;
