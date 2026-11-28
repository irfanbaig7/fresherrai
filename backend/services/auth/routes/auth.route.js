import { Router } from "express";
import { currentSession, login, logout, useInterviewCoins } from "../controllers/auth.controller.js";
import { requireSession } from "../../../shared/requireSession.js";

const authRouter = Router();

authRouter.post("/login", login);
authRouter.get("/logout", logout);
authRouter.get("/current-session", requireSession, currentSession);
authRouter.post("/use-coins", requireSession, useInterviewCoins);

export default authRouter;
