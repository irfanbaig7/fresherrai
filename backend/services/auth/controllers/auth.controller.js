import crypto from "crypto";

import { getAuth } from "firebase-admin/auth";

import { app } from "../configs/firebase.js";
import User from "../model/user.model.js";
import  redis from "../../../shared/redis/redis.js";

const sessionCookie = {
  httpOnly: true,
  secure: true,
  sameSite: process.env.SESSION_SAME_SITE === "lax" ? "lax" : "none",
};

export async function currentSession(req, res) {
    try {
        const user = await User.findById(req.headers["x-user-id"]).select("name email interviewCoin").lean();
        const session = user && { userId: String(user._id), name: user.name, email: user.email, interviewCoin: user.interviewCoin };
        return res.set("Cache-Control", "no-store").json({ success: true, user: session });
    } catch {
        return res.status(503).json({ message: "Your account could not be loaded. Try again." });
    }
}

export const login = async (req, res) => {

  try {

    const { token } = req.body;

    const decoded = await getAuth(app).verifyIdToken(token);

    let user = await User.findOne({
      firebaseUid: decoded.uid,
    });

    if (!user) {

      user = await User.create({

        firebaseUid: decoded.uid,

        email: decoded.email,

        name: decoded.name

      });

    }

    const sessionId =crypto.randomUUID();

    await redis.set(`session:${sessionId}`, JSON.stringify({
        userId:
        user._id,

        name:
        user.name,

        email:
        user.email,

        interviewCoin:
        user.interviewCoin

      }),"EX", 60 * 60 * 24 * 7);

    res.cookie( "session", sessionId,{
        ...sessionCookie,
        maxAge:1000 * 60 * 60 * 24 * 7,
      }
    );

    return res.json({ success:true,user});

  } catch (error) {
console.log(error)
    return res.status(401).json({ message: error.message, });

  }

};

export const logout = async (req, res) => {
  try {

    const sessionId = req.cookies?.session;

    if (sessionId) {
      await redis.del(`session:${sessionId}`);
    }

    res.clearCookie("session", sessionCookie);

    return res.json({
      success: true,
      message: "Logged out successfully",
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
export const useInterviewCoins = async (req, res) => {
  const { action, coins } = req.body ?? {};
  const cost = 10;
  if (action !== "download-pdf" || (coins !== undefined && coins !== cost)) {
    return res.status(400).json({ success: false, message: "Invalid PDF export action." });
  }

  const userId = req.headers["x-user-id"];
  try {
    const user = await User.findOneAndUpdate(
      { _id: userId, interviewCoin: { $gte: cost } },
      { $inc: { interviewCoin: -cost } },
      { returnDocument: "after" },
    );
    if (!user) {
      const currentUser = await User.findById(userId).select("interviewCoin");
      if (!currentUser) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      return res.status(403).json({
        success: false,
        message: "You need 10 coins to download a PDF.",
        interviewCoin: currentUser.interviewCoin,
      });
    }

    const sessionKey = `session:${req.cookies.session}`;
    try {
      const cachedSession = JSON.parse(await redis.get(sessionKey));
      if (cachedSession?.userId === userId) {
        await redis.set(
          sessionKey,
          JSON.stringify({ ...cachedSession, interviewCoin: user.interviewCoin }),
          "XX", "KEEPTTL"
        );
      }
    } catch {
      console.warn("Could not refresh the session coin balance");
    }

    return res.json({ success: true, action, interviewCoin: user.interviewCoin });
  } catch (error) {
    console.error("PDF export charge failed", error.name);
    return res.status(500).json({ success: false, message: "PDF export could not be started. Try again." });
  }
};
