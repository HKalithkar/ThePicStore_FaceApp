import mongoose from "mongoose"

const photoSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
  },
  eventId: {
    type: String,
    required: true,
  },
  collection: {
    type: String,
    required: true,
  },
  noOfFaces: {
    type: Number,
  },
  faceIds: {
    type: [String],
    default: [],
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
})

const Photos = mongoose.models.Photos || mongoose.model("Photos", photoSchema)

export default Photos