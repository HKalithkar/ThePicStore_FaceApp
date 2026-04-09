import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/conn"
import Users from "@/lib/models/Users"

export async function GET(request: NextRequest, { params }: { params: { userId: string } }) {
  try {
    await connectDB()
    const { userId } = params
    const user = await Users.findOne({ faceId: userId })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error("Error fetching user: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
