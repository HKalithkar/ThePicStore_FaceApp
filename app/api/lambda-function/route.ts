import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/conn"
import { addNewPhoto } from "@/lib/aws/services"

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const { key, eventId, bucketName } = await request.json()
    console.log({ key, eventId, bucketName })

    const keyParts = key.split("/")
    if (keyParts.length >= 3 && keyParts[1] === "photos") {
      console.log(eventId, eventId?.split("-", 2))
      const collectionId = `collection-${eventId?.split("event-")[1]}`
      const response = await addNewPhoto(decodeURIComponent(key.replace(/\+/g, " ")), eventId, collectionId, bucketName)
    }

    return NextResponse.json({})
  } catch (error) {
    console.log("error: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
