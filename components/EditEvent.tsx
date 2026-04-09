"use client"

import { useState, useEffect } from "react"
import type React from "react"

interface EventType {
  _id: string
  name: string
  description: string
  address: string
  date: string
  userLinkExpiry: number
}

interface EditEventProps {
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>
  existingEvent: EventType
}

export default function EditEvent({ existingEvent, setIsEditing }: EditEventProps) {
  const [eventDetails, setEventDetails] = useState<EventType>(existingEvent)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (existingEvent) {
      setEventDetails(existingEvent)
    }
  }, [existingEvent])

  const getTodayDateTimeLocal = () => {
    const now = new Date()
    const pad = (n: number) => n.toString().padStart(2, "0")
    const yyyy = now.getFullYear()
    const MM = pad(now.getMonth() + 1)
    const dd = pad(now.getDate())
    const hh = pad(now.getHours())
    const mm = pad(now.getMinutes())
    return `${yyyy}-${MM}-${dd}T${hh}:${mm}`
  }

  // Utility function to convert ISO string to "YYYY-MM-DDTHH:MM"
  function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch(`/api/events/${existingEvent._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventDetails),
      })

      if (response.ok) {
        alert("Event updated successfully!")
      } else {
        throw new Error("Failed to update event")
      }
    } catch (error) {
      console.error("Error updating event:", error)
      alert("Failed to update event.")
    } finally {
      setIsLoading(false)
      setIsEditing(false)
      window.location.reload()
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Edit Event</h2>
          <button className="modal-close" onClick={() => setIsEditing(false)} aria-label="Close">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style={{ marginRight: "0.5rem" }}>
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Event Name
              </label>
              <input
                type="text"
                className="form-control"
                value={eventDetails.name}
                onChange={(e) => setEventDetails((prev) => ({ ...prev, name: e.target.value }))}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style={{ marginRight: "0.5rem" }}>
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Description
              </label>
              <textarea
                className="form-control"
                value={eventDetails.description}
                onChange={(e) => setEventDetails((prev) => ({ ...prev, description: e.target.value }))}
                required
                disabled={isLoading}
                rows={3}
                style={{ resize: "vertical", minHeight: "80px" }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style={{ marginRight: "0.5rem" }}>
                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Location
              </label>
              <input
                type="text"
                className="form-control"
                value={eventDetails.address}
                onChange={(e) => setEventDetails((prev) => ({ ...prev, address: e.target.value }))}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style={{ marginRight: "0.5rem" }}>
                  <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Date & Time
              </label>
              <input
                type="datetime-local"
                className="form-control"
                value={formatDate(eventDetails.date)}
                min={getTodayDateTimeLocal()}
                onChange={(e) => setEventDetails((prev) => ({ ...prev, date: e.target.value }))}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style={{ marginRight: "0.5rem" }}>
                  <path d="M12 8v4l3 3m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                User Link Expiry Duration (Days)
                {eventDetails.userLinkExpiry < 3 && (
                  <span style={{ color: "red", fontSize: "0.75em", marginLeft: "0.5rem" }}>
                    Minimum duration should be 3
                  </span>
                )}
              </label>
              <input
                type="number"
                className="form-control"
                value={eventDetails.userLinkExpiry}
                min={3}
                onChange={(e) => setEventDetails((prev) => ({ ...prev, userLinkExpiry: Number(e.target.value) }))}
                required
                disabled={isLoading}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "1rem" }}>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? <div className="spinner"></div> : "Update Event"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
