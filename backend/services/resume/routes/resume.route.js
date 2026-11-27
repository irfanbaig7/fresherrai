import express from "express"

import { getResume, uploadResume } from "../controllers/resume.controller.js"
import { jobMatch, starCoach } from "../controllers/prep.controller.js"
import { upload } from "../middleware/multer.js"

const resumeRouter = express.Router()


resumeRouter.post("/upload",upload.single("resume"),uploadResume)

resumeRouter.get("/get-resume",getResume)
resumeRouter.post("/job-match", jobMatch)
resumeRouter.post("/star-coach", starCoach)

export default resumeRouter;
