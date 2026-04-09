import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  photo: {
    type: String,
    required: true,
  },
  faceId: {
    type: String,
    required: true,
  },
  eventId: {
    type: String,
    required: true,
  },
  collectionId: {
    type: String,
    required: true,
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 72 * 60 * 60 * 1000), // 72 hours in milliseconds
  },
  phone: {
    type: Number,
    required: true,
  },
  link: {
    type: String,
    required: true,
  },
  lastRefreshed: {
    type: Date,
    default: Date.now,
  },
  matchedPhotos: {
    type: [String],
    default: [],
  },
})

const Users = mongoose.models.Users || mongoose.model("Users", userSchema)

export default Users