"use client"

import type React from "react"

import { useState } from "react"

interface NewEventProps {
  setNewEvent: (value: boolean) => void
  setEvents: React.Dispatch<React.SetStateAction<any[]>>
}

export default function NewEvent({ setNewEvent, setEvents }: NewEventProps) {
  const [eventDetails, setEventDetails] = useState({
    name: "",
    description: "",
    address: "",
    date: "",
    userLinkExpiry: 3
  })
  const [isLoading, setIsLoading] = useState(false)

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const data = {
        ...eventDetails,
        owner: typeof window !== "undefined" ? sessionStorage.getItem("username") : null,
        id: Date.now().toString(),
      }

      console.log(data);
      // return;

      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        const responseData = await response.json()
        setEvents((prev) => [...prev, responseData])
        alert("Event created successfully!")
        setEventDetails({
          name: "",
          description: "",
          address: "",
          date: "",
          userLinkExpiry: 3
        })
        setNewEvent(false)
      } else {
        throw new Error("Failed to create event")
      }
    } catch (error) {
      alert("Failed to create event.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Create New Event</h2>
          <button className="modal-close" onClick={() => setNewEvent(false)} aria-label="Close">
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
                placeholder="Enter event name"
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
                placeholder="Describe your event"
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
                placeholder="Enter event location"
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
                value={eventDetails.date || ""}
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
                value={eventDetails.userLinkExpiry || ""}
                min={3}
                onChange={(e) => setEventDetails((prev) => ({ ...prev, userLinkExpiry: Number(e.target.value) }))}
                required
                disabled={isLoading}
              />
            </div>

            <div style={{ display: "flex", gap: "0.75rem", paddingTop: "1rem" }}>
              <button
                type="button"
                onClick={() => setNewEvent(false)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={isLoading}>
                {isLoading ? <div className="spinner"></div> : "Create Event"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
