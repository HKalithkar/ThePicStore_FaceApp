"use client"

import { useState } from "react"
import EditEvent from "./EditEvent"

interface EventData {
  _id: string
  name: string
  description: string
  address: string
  date: string
  qrLink: string
  eventId: string
  attendees: number
  userLinkExpiry: number
}

interface EventDetailsProps {
  data: EventData
}

export default function EventDetails({ data }: EventDetailsProps) {
  const [isEditing, setIsEditing] = useState(false)
  const formatDate = (dateString: string) => {
    if (!dateString) return "Date not specified"
    const date = new Date(dateString)
    return date.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleModify = (action: "edit" | "delete") => {
    if(action === "edit") {
      setIsEditing(true)
    } else if(action === "delete") {
      if (confirm("Are you sure you want to delete this event?")) {
        fetch(`/api/events/${data._id}`, {
          method: "DELETE",
        })
          .then((response) => {
            if (!response.ok) throw new Error("Failed to delete event")
            alert("Event deleted successfully!")
            window.location.reload()
          })
          .catch((error) => {
            console.error("Delete error:", error)
            alert("Failed to delete event")
          })
      }
    }
  }

  const handleQrDownload = async (imageUrl: string) => {
    try {
      const response = await fetch("/api/download-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imageUrls: [imageUrl] }),
      })

      if (!response.ok) throw new Error("Failed to download image")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      const filename = `${data.name}_qrcode.png`
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      alert("QR code downloaded successfully!")
    } catch (error) {
      console.error("Download error:", error)
      alert("Download failed")
    }
  }

  if(isEditing) {
    return <EditEvent existingEvent={data} setIsEditing={setIsEditing} />
  }

  return (
    <div className="card event-card fade-in">
      <div className="event-card-header">
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="event-card-title">{data.name}</h3>
            <div className="event-card-modify">
              <div className="event-meta-edit" onClick={() => handleModify("edit")}>
                <div className="event-meta-item">
                  <svg
                    className="event-meta-icon"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                    />
                  </svg>
                </div>
              </div>
              <div className="event-meta-delete" onClick={() => handleModify("delete")}>
                <div className="event-meta-item">
                  <svg
                    className="event-meta-icon"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m2 0a2 2 0 00-2-2H9a2 2 0 00-2 2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          {
            new Date(data.date) < new Date() ?
            <div className="event-card-status expired">Expired</div> :
            <div className="event-card-status active">Active</div>
          }
        </div>
      </div>

      <p className="event-card-description">{data.description}</p>

      <div className="event-meta">
        <div className="event-meta-item">
          <svg className="event-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          {formatDate(data.date)}
        </div>

        <div className="event-meta-item">
          <svg className="event-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {data.address || "Location not specified"}
        </div>

        <div className="event-meta-item">
          <svg className="event-meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          {data.attendees || 0} attendees
        </div>
      </div>

      <div className="event-card-footer">
        <div className="event-qr-section">
          <span className="event-qr-label">Event QR Code</span>
          {data.qrLink && (
            <img src={data.qrLink || "/placeholder.svg?height=64&width=64"} alt="QR Code" className="event-qr-code" />
          )}
        </div>

        <div className="event-actions">
          {data.qrLink && (
            <button className="btn btn-primary" onClick={() => handleQrDownload(data.qrLink)}>
              Download QR
            </button>
          )}
        </div>

        <div className="event-link">
          <a
            href={`${window.location.origin}/events/${data.eventId}/newUser`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Registration Link →
          </a>
        </div>
      </div>
    </div>
  )
}
