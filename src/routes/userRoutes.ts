import { Router } from "express";
import { signin, signup } from "../controllers/AuthN.js";
import { createContent, deleteContent, getContent } from "../controllers/contentController.js";
import { auth } from "../middlewares/AuthZ.js";

// create router instance
const router = Router();

// define routes
router.post("/signup",signup);
router.post("/signin",signin);
router.post("/createContent",auth,createContent);
router.get("/getContent",auth, getContent);
router.delete("/deleteContent",auth, deleteContent);

// export router
export default router;