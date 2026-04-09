import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db/conn"
import Photos from "@/lib/models/Photos"

export async function GET() {
  try {
    await connectDB()
    const photos = await Photos.find({})
    return NextResponse.json(photos)
  } catch (error) {
    console.error("Error fetching photos: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
