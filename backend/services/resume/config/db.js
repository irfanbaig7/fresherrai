import mongoose from "mongoose";

export const connectDB=async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, { dbName: process.env.MONGODB_DB_NAME })
        console.log("Connected DB")
    } catch (error) {
        console.log("MongoDb error",error)
    }
    
}
