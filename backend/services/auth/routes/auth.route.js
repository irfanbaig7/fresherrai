import { Router } from "express";
import { login, logout, useInterviewCoins } from "../controllers/auth.controller.js";
import { requireSession } from "../../../shared/requireSession.js";

const authRouter = Router();

authRouter.post("/login", login);
authRouter.get("/logout", logout);
authRouter.post("/use-coins", requireSession, useInterviewCoins);

export default authRouter;
