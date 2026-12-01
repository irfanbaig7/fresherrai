import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import { connectDb } from "./configs/db.js";
import authRouter from "./routes/auth.route.js";
import mongoose from "mongoose"
import { serviceReadiness } from "../../shared/readiness.js"

const app = express();
app.get("/readyz", serviceReadiness(mongoose.connection))

app.use(express.json());

app.use(cookieParser());

const PORT = process.env.PORT || 6001

app.use("/",authRouter);

app.listen(PORT, process.env.HOST, () => {
    console.log( `Auth Service Started on ${PORT}`);
    connectDb()
  }
);
