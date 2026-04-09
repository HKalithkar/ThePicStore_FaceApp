import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/conn"
import Users from "@/lib/models/Users"
import { createNewUser, refreshPhotos, saveSelfie } from "@/lib/aws/services"

export async function GET() {
  try {
    await connectDB()
    const users = await Users.find({})
    return NextResponse.json(users)
  } catch (error) {
    console.error("Error fetching users: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()

    if (body?.faceId) {
      const faceId = body.faceId
      const collectionId = body.collectionId
      const { matchedPhotos } = await refreshPhotos(faceId, collectionId)
      await Users.updateOne({ faceId }, { $set: { matchedPhotos } })
      return NextResponse.json(matchedPhotos)
    }

    const { name, email, photo, phone, eventId, collectionId, expiresAt } = body
    const user = await Users.findOne({ eventId, email })

    if (user) {
      return NextResponse.json({ emailRegistered: true }, { status: 400 })
    }

    const func_response = await createNewUser(photo, collectionId)
    const selfie_url = await saveSelfie(photo, eventId)
    const link = `/events/${eventId}/${func_response?.faceId}`

    const obj = {
      name,
      email,
      phone,
      eventId,
      collectionId,
      photo: selfie_url,
      link,
      expiresAt,
      ...func_response,
    }

    const newUser = new Users(obj)
    await newUser.save()

    return NextResponse.json(obj, { status: 201 })
  } catch (error) {
    console.error("Error creating user: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
