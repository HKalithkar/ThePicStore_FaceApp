"use client";

import type React from "react";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";

interface EventData {
  name: string;
  description: string;
  address: string;
  date: string;
  collection: string;
  userLinkExpiry: number;
  attendees: number;
}

interface NewUser {
  name?: string;
  email?: string;
  phone?: string;
}

export default function NewUser() {
  const params = useParams();
  const eventId = params.eventId as string;
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [eventData, setEventData] = useState<EventData>({} as EventData);
  const [newUser, setNewUser] = useState<NewUser>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatDate = (dateString: string) => {
    if (!dateString) return "Date not specified";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const triggerCamera = () => {
    if (cameraRef.current) {
      cameraRef.current.click();
    }
  };

  const handleNewUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!photo) {
      alert("Please take a selfie to continue");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newUser,
          photo,
          eventId,
          collectionId: eventData.collection,
          expiresAt: new Date(
            Date.now() + 24 * eventData.userLinkExpiry * 60 * 60 * 1000
          ),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("User registered successfully");
        setEventData((prev) => ({ ...prev, attendees: prev.attendees + 1 }));

        await fetch(`/api/events/${eventId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ attendees: eventData.attendees + 1 }),
        });
        const link = data.link;
        router.push(link);
      } else {
        throw new Error(data.error || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Failed to register user");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const response = await fetch(`/api/events/${eventId}`);
        const data = await response.json();
        setEventData(data);
      } catch (error) {
        console.error("Error fetching event data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEventData();
  }, [eventId]);

  if (isLoading) {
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
    );
  }

  return (
    <div className="newuser-page">
      <div className="newuser-container">
        {/* Event Information */}
        <div className="event-info-card">
          <div className="event-info-header">
            <h1 className="event-info-title">Join Event</h1>
            <p className="event-info-subtitle">
              Register to receive your photos automatically
            </p>
          </div>

          <div className="event-info-details">
            <h2 className="event-info-name">{eventData.name}</h2>
            <div className="event-info-grid">
              <div className="event-info-item">
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formatDate(eventData.date)}
              </div>
              <div className="event-info-item">
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {eventData.address}
              </div>
              <div className="event-info-item">
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {eventData.description}
              </div>
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <div className="registration-form-card">
          <form onSubmit={handleNewUser}>
            <div className="registration-form-grid">
              {/* Personal Information */}
              <div>
                <h3 className="form-section-title">Personal Information</h3>

                <div className="form-group">
                  <label className="form-label">
                    <svg
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      style={{ marginRight: "0.5rem" }}
                    >
                      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                    placeholder="Enter your full name"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <svg
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      style={{ marginRight: "0.5rem" }}
                    >
                      <path d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                    placeholder="Enter your email"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <svg
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      style={{ marginRight: "0.5rem" }}
                    >
                      <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    required
                    placeholder="Enter your phone number"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Photo Capture */}
              <div>
                <h3 className="form-section-title">Profile Photo</h3>

                <div className="photo-capture-area">
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={handleCapture}
                    style={{ display: "none" }}
                    disabled={isSubmitting}
                  />

                  {photo ? (
                    <div className="photo-preview">
                      <img
                        src={photo || "/placeholder.svg?height=192&width=192"}
                        alt="Captured selfie"
                      />
                      <button
                        type="button"
                        onClick={triggerCamera}
                        className="photo-retake-btn"
                        disabled={isSubmitting}
                      >
                        <svg
                          width="16"
                          height="16"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586l-2 2V6H5v10.414l3-3 4.586 4.586H9a1 1 0 100 2h8a1 1 0 001-1v-4.586l2-2V20a1 1 0 01-1 1H4a1 1 0 01-1-1V4z" />
                        </svg>
                      </button>
                      <p className="photo-capture-help">
                        Tap the camera icon to retake
                      </p>
                    </div>
                  ) : (
                    <div className="photo-capture-placeholder">
                      <svg
                        className="photo-capture-icon"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586l-2 2V6H5v10.414l3-3 4.586 4.586H9a1 1 0 100 2h8a1 1 0 001-1v-4.586l2-2V20a1 1 0 01-1 1H4a1 1 0 01-1-1V4z" />
                      </svg>
                      <button
                        type="button"
                        onClick={triggerCamera}
                        className="btn btn-primary"
                        disabled={isSubmitting}
                      >
                        Take Selfie
                      </button>
                      <p className="photo-capture-help">
                        We'll use this to find your photos at the event
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Section */}
            <div className="submit-section">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", padding: "1rem" }}
                disabled={isSubmitting || !photo}
              >
                {isSubmitting ? (
                  <>
                    <div
                      className="spinner"
                      style={{ marginRight: "0.5rem" }}
                    ></div>
                    Registering...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </button>

              {!photo && (
                <p className="submit-error">
                  Please take a selfie to complete registration
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
