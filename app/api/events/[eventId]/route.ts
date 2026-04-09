import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/conn"
import Events from "@/lib/models/Events"

export async function GET(request: NextRequest, { params }: { params: { eventId: string } }) {
  try {
    await connectDB()
    const { eventId } = params
    const event = await Events.findOne({ eventId })

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    return NextResponse.json(event)
  } catch (error) {
    console.error("Error fetching event: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
export async function PUT(request: NextRequest, { params }: { params: { eventId: string } }) {
  try {
    await connectDB()
    const { eventId } = params
    const data = await request.json()

    const updatedEvent = await Events.findOneAndUpdate(
      { _id: eventId },
      { $set: data },
      { new: true }
    )

    if (!updatedEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    return NextResponse.json(updatedEvent)
  } catch (error) {
    console.error("Error updating event: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { eventId: string } }) {
  try {
    await connectDB()
    const { eventId } = params

    const deletedEvent = await Events.findOneAndDelete({ _id: eventId })
    console.log('deletedEvent: ', deletedEvent);

    if (!deletedEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Event deleted successfully" })
  } catch (error) {
    console.error("Error deleting event: ", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}