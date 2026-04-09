import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/conn"
import Events from "@/lib/models/Events"
import { createCollection, createEventInAWS, createQrCode } from "@/lib/aws/services"

export async function GET() {
  try {
    await connectDB()
    const events = await Events.find({})
    return NextResponse.json(events)
  } catch (error) {
    console.error("Error fetching events: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    // console.log(await request.json())    
    const { name, description, address, date, owner, userLinkExpiry } = await request.json()
    
    const existingEvent = await Events.findOne({ name })
    if (existingEvent) {
      return NextResponse.json({ eventExists: true }, { status: 400 })
    }
    
    const eventId = `event-${name.toLowerCase().replace(/\s+/g, "")}`
    const collection = `collection-${name.toLowerCase().replace(/\s+/g, "")}`
    const link = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/events/${eventId}/newUser`
    console.log(link);

    const qrLink = await createQrCode(eventId, link)
    await createCollection(collection)
    await createEventInAWS(eventId)

    const obj = {
      owner: Number(owner),
      eventId,
      name,
      description,
      address,
      date,
      qrLink,
      collection,
      userLinkExpiry
    }

    const newEvent = new Events(obj)
    await newEvent.save()

    return NextResponse.json(obj, { status: 201 })
  } catch (error) {
    console.error("Error creating event: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
