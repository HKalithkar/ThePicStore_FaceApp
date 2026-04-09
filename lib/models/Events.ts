import mongoose from "mongoose"

const eventSchema = new mongoose.Schema({
  owner: {
    type: Number,
    required: true,
  },
  eventId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  address: {
    type: String,
  },
  date: {
    type: Date,
    required: true,
  },
  userLinkExpiry: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["upcoming", "completed"],
    default: "upcoming",
  },
  qrLink: {
    type: String,
    required: true,
  },
  collection: {
    type: String,
    required: true,
  },
  attendees: {
    type: Number,
    default: 0
  }
})

const Events = mongoose.models.Events || mongoose.model("Events", eventSchema)

export default Events