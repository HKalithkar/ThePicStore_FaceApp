import axios from "axios"
import QRCode from "qrcode"
import { rekognition, s3 } from "./config"
import Photos from "../models/Photos"

export const createCollection = async (name: string) => {
  try {
    const collections = await rekognition.listCollections().promise()

    if (collections.CollectionIds?.includes(name)) {
      return false
    }
    console.log(`Creating new collection ${name}`)
    await rekognition.createCollection({ CollectionId: name }).promise()
    console.log(`${name} collection created successfully`)
    return true
  } catch (error) {
    console.error("Error creating collection: ", error)
    throw error
  }
}

export const createEventInAWS = async (name: string) => {
  try {
    const folders = [`${name}/`, `${name}/selfies/`, `${name}/photos/`]
    const promises = folders.map((folder) => {
      const params = {
        Bucket: "groupfaces-qrcode",
        Key: folder,
        Body: "",
      }
      return s3.putObject(params).promise()
    })

    await Promise.all(promises)
    console.log(`Event folders for ${name} created successfully`)
  } catch (error) {
    console.error("Error creating event folders: ", error)
    throw error
  }
}

export const createQrCode = async (eventId: string, link: string) => {
  try {
    const qrCodeBuffer = await QRCode.toBuffer(link, {
      type: "png",
      width: 1024, // High resolution (you can increase further if needed)
      margin: 4,   // Optional: adds white space around QR code
      errorCorrectionLevel: "H" // High error correction for better scanning
    })
    const key = `${eventId}/qrcode/qr_code.png`
    const params = {
      Bucket: "groupfaces-qrcode",
      Key: key,
      Body: qrCodeBuffer,
      ContentType: "image/png",
    }

    await s3.putObject(params).promise()
    console.log(`QR code uploaded successfully to ${key}`)

    const qrCodeUrl = `https://groupfaces-qrcode.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
    return qrCodeUrl
  } catch (error) {
    console.error("Error generating QR code: ", error)
    throw error
  }
}

export const createNewUser = async (photo: string, collectionId: string) => {
  try {
    // Download the selfie image from the provided URL
    const response = await axios.get(photo, { responseType: "arraybuffer" })
    const imageBytes = Buffer.from(response.data, "binary")

    // Index the face into the specified collection
    const indexParams = {
      CollectionId: collectionId,
      Image: { Bytes: imageBytes },
    }
    const indexResult = await rekognition.indexFaces(indexParams).promise()

    if (!indexResult.FaceRecords || indexResult.FaceRecords.length === 0) {
      throw new Error("No face detected in the image.")
    }

    const faceId = indexResult?.FaceRecords[0]?.Face?.FaceId

    // Search for matching faces in the same collection
    const searchParams = {
      CollectionId: collectionId,
      Image: { Bytes: imageBytes },
    }
    const searchResult = await rekognition.searchFacesByImage(searchParams).promise()

    const matchedFaceIds = (searchResult.FaceMatches || []).map((match) => match.Face.FaceId)
    const matchedImages = await Photos.find({ faceIds: { $in: matchedFaceIds } })
    const matchedPhotos = matchedImages.map((img) => img.url)

    return { faceId, matchedPhotos }
  } catch (error) {
    console.error("Error indexing/searching face: ", error)
    throw error
  }
}

export const refreshPhotos = async (faceId: string, collectionId: string) => {
  try {
    const searchParams = {
      CollectionId: collectionId,
      FaceId: faceId,
    }

    const searchResult = await rekognition.searchFaces(searchParams).promise()

    const matchedFaceIds = (searchResult.FaceMatches || []).map((match) => match.Face.FaceId)

    const matchedImages = await Photos.find({ faceIds: { $in: matchedFaceIds } })
    const matchedPhotos = matchedImages.map((img) => img.url)

    return { matchedPhotos }
  } catch (error) {
    console.error("Error refreshing photos for faceId:", error)
    throw error
  }
}

export const saveSelfie = async (photo: string, eventId: string) => {
  try {
    // Download the selfie image from the provided URL
    const response = await axios.get(photo, { responseType: "arraybuffer" })
    const imageBuffer = Buffer.from(response.data, "binary")

    // Detect content type from response headers, fallback to 'application/octet-stream'
    const contentType = response.headers["content-type"] || "application/octet-stream"

    // Generate a unique filename for the selfie, use extension from content type if possible
    let extension = "png"
    if (contentType && contentType.startsWith("image/")) {
      extension = contentType.split("/")[1].split(";")[0]
    }
    const timestamp = Date.now()
    const selfieKey = `${eventId}/selfies/selfie_${timestamp}.${extension}`

    // Upload the selfie to S3
    const params = {
      Bucket: "groupfaces-qrcode",
      Key: selfieKey,
      Body: imageBuffer,
      ContentType: contentType,
    }
    await s3.putObject(params).promise()

    // Return the S3 URL of the uploaded selfie
    const selfieUrl = `https://groupfaces-qrcode.s3.${process.env.AWS_REGION}.amazonaws.com/${selfieKey}`
    return selfieUrl
  } catch (error) {
    console.error("Error saving selfie to S3:", error)
    throw error
  }
}

export const addNewPhoto = async (key: string, eventId: string, collectionId: string, bucketName: string) => {
  try {
    // Build the S3 URL
    const url = `https://${bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`

    // Check if the photo already exists in the collection
    const existingPhoto = await Photos.findOne({ url, collection: collectionId })
    if (existingPhoto) {
      console.log("Photo already exists in the collection, skipping indexing.")
      return { faceIds: existingPhoto.faceIds }
    }

    // Index the face into the specified collection using S3Object (avoids 5MB limit)
    const indexParams = {
      CollectionId: collectionId,
      Image: {
        S3Object: {
          Bucket: bucketName,
          Name: key,
        },
      },
      QualityFilter: "NONE",
    }

    const indexResult = await rekognition.indexFaces(indexParams).promise()

    // Collect all FaceIds from the response
    const faceIds = (indexResult.FaceRecords || []).map((record) => record?.Face?.FaceId)
    console.log(faceIds);

    // Save photo info to DB if faces were indexed
    if (faceIds.length > 0) {
      const photoDoc = new Photos({
        url,
        eventId,
        noOfFaces: faceIds.length,
        collection: collectionId,
        faceIds,
      })
      await photoDoc.save()
    }

    return { faceIds }
  } catch (error) {
    console.error("Error adding new photo: ", error)
    throw error
  }
}