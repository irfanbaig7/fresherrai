import redis from "../../../shared/redis/redis.js";
import { checkCoins, CoinError, saveWithCoins } from "../../../shared/coins.js";
import graph from "../graph/roadmap.graph.js";
import Roadmap from "../models/roadmap.model.js";



export const generateRoadmap =async (req,res)=> {
    try {
        const {
            role,
      targetPackage,
      useResume = false,
      resume,} = req.body ?? {};

      const userId = req.headers["x-user-id"]

      if(typeof role !== "string" || !role.trim() || role.length > 120 ||
         typeof targetPackage !== "string" || !targetPackage.trim() || targetPackage.length > 40){
        return res.status(400).json({
        success: false,
        message: "Role and Target Package are required.",
      });}

      if(useResume && !resume){
         return res.status(400).json({
        success: false,
        message: "Resume data is required.",
      });
      }

      await checkCoins(Roadmap.db, userId, 20);
      const result = await graph.invoke({
        role,
      targetPackage,
      useResume,
      resume,
      })

      if (!result.roadmap?.modules?.length) throw new Error("No roadmap modules generated");
      const { data: roadmap, interviewCoin } = await saveWithCoins(Roadmap.db, req, 20, async (session) => {
        const { title, targetPackage, duration, level, modules } = result.roadmap;
        const [created] = await Roadmap.create([{ userId, title, targetPackage, duration, level, modules }], { session });
        return created;
      });
      await redis.del(`userRoadmaps:${userId}`).catch(() => console.warn("Could not refresh roadmap history"));

      return res.status(201).json({
      success: true,
      message: "Roadmap generated successfully.",
      data: roadmap,
      interviewCoin,
    });


    } catch (error) {
        if (error instanceof CoinError) return res.status(error.status).json({ message: error.message });
        console.error("Roadmap generation failed:", error.name, error.status ?? "");
    return res.status(503).json({
      success: false,
      message: "Roadmap could not be generated. No coins were used. Try again.",
    });
    }
}


export const getAllRoadmap = async (req,res) => {
    try {
        const userId = req.headers["x-user-id"]
        const cache = await redis.get(`userRoadmaps:${userId}`)

        if(cache){
            return res.status(200).json({
        success: true,
        data: JSON.parse(cache),
      })
        }

        const roadmaps = await Roadmap.find({userId}).sort({createdAt: -1})

        await redis.set(`userRoadmaps:${userId}`,JSON.stringify(roadmaps),"EX",60*60)

    return res.json({
      success: true,
      data: roadmaps,
    });
    } catch (error) {
       console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
    }
}

export const getRoadmapbyId = async (req,res) => {
    try {
        const {id} = req.params;
        const userId = req.headers["x-user-id"];

        if (!/^[a-f0-9]{24}$/i.test(id)) {
            return res.status(404).json({ success: false, message: "Roadmap not found" });
        }

        const cache = await redis.get(`roadmap:${id}`)
        if(cache && JSON.parse(cache).userId === userId){
            return res.json({
                success: true,
                fromCache: true,
                data: JSON.parse(cache)
            });

        }

        const roadmap = await Roadmap.findOne({
             _id: id,
            userId:userId
        })

        if(!roadmap){
            return res.status(404).json({
                success: false,
                message: "Roadmap not found"
            });
        }

        await redis.set(`roadmap:${id}`,JSON.stringify(roadmap),"EX", 60*60)

        return res.json({
            success: true,
            fromCache: false,
            data: roadmap
        });
    } catch (error) {
      console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
    }  
    
}
