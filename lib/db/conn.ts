import mongoose from "mongoose"

const MONGO_URI =
  process.env.MONGODB_URI || "mongodb+srv://Harshith:WxxjD1tJnpp7pTDp@thinkwise-cluster.fhvo2.mongodb.net/faceCompare"

let isConnected = false

export async function connectDB() {
  // if (isConnected) {
  //   return
  // }
  
  try {
    console.log(MONGO_URI);
    await mongoose.connect(MONGO_URI)
    isConnected = true
    console.log("faceCompare DB connected successfully")
  } catch (err) {
    console.error("MongoDB connection error:", err)
    throw err
  }
}