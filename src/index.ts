// 1. library imports
import express from "express";
import dbConnect from "./config/database.js";
import userRoutes from "./routes/userRoutes.js";
import cookieParser from "cookie-parser";

// 2. db connect
dbConnect();

// 3. app
const app = express();
app.use(express.json());
app.use(cookieParser()); //cookieParser

// app.use(
//   cors({
//     origin: true,       // allow all origins
//     credentials: true,  // allow cookies & auth headers
//   })
// );


// mount routes
app.use("/api/v1/auth", userRoutes);


// content
// app.post("/api/v1/content", (req,res)=> {

// })

// app.get("/api/v1/content", (req,res)=> {

// })

// app.delete("/api/v1/content", (req,res)=> {
    
// })

// app.post("/api/v1/brain/share", (req,res)=> {

// })

// app.get("/api/v1/brain/:shareLink", (req,res)=> {

// })

const PORT = process.env.PORT;
app.listen(PORT, ()=>{
    console.log(`Server Started Succesfully on port ${PORT}`);
});