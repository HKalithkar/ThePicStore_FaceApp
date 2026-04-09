"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/Header"
import NewEvent from "@/components/NewEvent"
import EventDetails from "@/components/EventDetails"

interface Event {
  _id: string
  owner: number
  eventId: string
  name: string
  description: string
  address: string
  date: string
  qrLink: string
  collection: string
  attendees: number
  userLinkExpiry: number
}

export default function EventsPage() {
  const [username, setUsername] = useState("")
  const [loggedIn, setLoggedIn] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const [newEvent, setNewEvent] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const username = sessionStorage.getItem("username")
    if (!username) {
      router.push("/login")
    } else {
      setUsername(username)
      setLoggedIn(true)
    }
  }, [router])

  useEffect(() => {
    const fetchEvents = async () => {
      if (!username) return

      try {
        setIsLoading(true)
        const response = await fetch("/api/events")
        const data = await response.json()
        if (Array.isArray(data)) {
          const requiredData = data.filter((event: Event) => event.owner === Number(username))
          setEvents(requiredData)
        }
      } catch (error) {
        console.error("Error fetching events:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchEvents()
  }, [username])

  if (!loggedIn) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <>
      {newEvent && <NewEvent setNewEvent={setNewEvent} setEvents={setEvents} />}
      <Header />

      <div className="events-page">
        <div className="container">
          <div className="events-header">
            <div>
              <h1 className="events-title">My Events</h1>
              <p className="events-subtitle">Manage your events and track attendees</p>
            </div>
            <button className="btn btn-primary" onClick={() => setNewEvent(true)}>
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 4v16m8-8H4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Create Event
            </button>
          </div>

          {isLoading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "3rem",
              }}
            >
              <div className="spinner"></div>
            </div>
          ) : events.length > 0 ? (
            <div className="events-grid">
              {events.map((event) => (
                <EventDetails key={event._id} data={event} />
              ))}
            </div>
          ) : (
            <div className="no-events">
              <div className="no-events-icon">
                <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
              </div>
              <h3>No Events Yet</h3>
              <p>Create your first event to get started with GroupFaces</p>
              <button className="btn btn-primary" onClick={() => setNewEvent(true)}>
                Create Your First Event
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
