import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import JSZip from 'jszip'

export async function POST(request: NextRequest) {
  try {
    const { imageUrls } = await request.json()
    if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
      return NextResponse.json({ error: "No image URLs provided" }, { status: 400 })
    }
    console.log(imageUrls.length);

    // Single image download
    if (imageUrls.length === 1) {
      const imageUrl = imageUrls[0]
      const response = await axios.get(imageUrl, { responseType: "arraybuffer" })
      const filename = imageUrl.split("/").pop()?.split("?")[0] || "image.png"

      return new NextResponse(response.data, {
        headers: {
          "Content-Type": response.headers["content-type"] || "image/png",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      })
    }
    console.log("Came here");
    // Multiple images → create zip
    const zip = new JSZip()

    await Promise.all(imageUrls.map(async (url, idx) => {
      try {
        console.log(url);
        const response = await axios.get(url, { responseType: "arraybuffer" })
        // const filename = url.split("/").pop()?.split("?")[0] || `image_${Date.now()}.png`
        const filename = `image${idx + 1}.${url.split(".").pop()?.split("?")[0]}`
        zip.file(filename, response.data)
      } catch (error) {
        console.warn(`Skipping failed URL: ${url}`)
      }
    }))

    const zipBlob = await zip.generateAsync({ type: "uint8array" })

    return new NextResponse(zipBlob, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="images.zip"',
      },
    })
  } catch (error) {
    console.error("Download error:", error)
    return NextResponse.json({ error: "Failed to process images" }, { status: 500 })
  }
}
