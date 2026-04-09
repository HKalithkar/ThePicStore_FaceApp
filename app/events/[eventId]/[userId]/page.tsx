"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface UserData {
  name: string;
  email: string;
  phone: string;
  photo: string;
  faceId: string;
  collectionId: string;
  matchedPhotos: string[];
  expiresAt: string;
  lastRefreshed: Date;
}

interface EventData {
  name: string;
}

export default function UserPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const userId = params.userId as string;
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [eventData, setEventData] = useState<EventData>({} as EventData);
  const [userData, setUserData] = useState<UserData>({} as UserData);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          faceId: userData.faceId,
          collectionId: userData.collectionId,
        }),
      });
      const data = await response.json();
      setPhotos(data);
      alert("Photos refreshed successfully!");
    } catch (error) {
      console.error("Error refreshing photos:", error);
      alert("Failed to refresh photos");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSelectAll = () => {
    photos.length === selectedPhotos.length ? setSelectedPhotos([]) : setSelectedPhotos([...photos]);
  }

  const handleDownload = async () => {
    try {
      const response = await fetch("/api/download-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrls: selectedPhotos }),
      });

      if (!response.ok) throw new Error("Failed to download images");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${userData.name?.toLowerCase()}_event-${eventData.name?.toLowerCase()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      alert("Images downloaded successfully");
    } catch (error) {
      console.error("Download error: ", error);
      alert("Download Failed");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventResponse, userResponse] = await Promise.all([
          fetch(`/api/events/${eventId}`),
          fetch(`/api/users/${userId}`),
        ]);

        const eventData = await eventResponse.json();
        const userData = await userResponse.json();

        setEventData(eventData);
        setUserData(userData);
        setPhotos(userData.matchedPhotos || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [eventId, userId]);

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

  if (userData.expiresAt && new Date(userData.expiresAt) < new Date()) {
    return (
      <div className="user-page">
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div
            style={{
              textAlign: "center",
              background: "white",
              padding: "3rem",
              borderRadius: "1rem",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              style={{
                width: "4rem",
                height: "4rem",
                background: "#fee2e2",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.5rem",
              }}
            >
              <svg width="32" height="32" fill="#dc2626" viewBox="0 0 24 24">
                <path
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                color: "#1e293b",
                marginBottom: "1rem",
              }}
            >
              Link Expired
            </h2>
            <p
              style={{
                color: "#64748b",
                marginBottom: "1.5rem",
                lineHeight: "1.6",
              }}
            >
              This registration link has expired. Please contact the event
              administrator for assistance.
            </p>
            <div
              style={{
                background: "#f1f5f9",
                padding: "1rem",
                borderRadius: "0.5rem",
                fontSize: "0.875rem",
                color: "#64748b",
              }}
            >
              <strong>Need help?</strong> Contact the event organizer to get a
              new registration link.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="user-page">
      {/* Header */}
      <div className="user-header">
        <div className="user-header-content">
          <div className="user-info">
            <img
              src={userData.photo || "/placeholder.svg?height=80&width=80"}
              alt="Profile"
              className="user-avatar"
            />
            <div className="user-details">
              <h1>{userData.name}</h1>
              <div className="user-contact">
                <div className="user-contact-item">
                  <svg
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {userData.email}
                </div>
                <div className="user-contact-item">
                  <svg
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {userData.phone}
                </div>
                <div className="user-contact-item">
                  <svg
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Event: {eventData.name}
                </div>
              </div>
            </div>
          </div>

          <div className="user-actions">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="btn btn-secondary"
            >
              {isRefreshing ? (
                <>
                  <div className="spinner"></div>
                  Refreshing...
                </>
              ) : (
                <>
                  <svg
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh Photos
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Share Link Section */}
      <div className="container" style={{ marginTop: "1.5rem" }}>
        <div className="share-link-card">
          <div className="share-link-label">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            Your Personal Link
          </div>
          <div className="share-link-container">
            <input
              type="text"
              readOnly
              value={window.location.href}
              className="share-link-input"
            />
            <button
              className="share-link-copy-btn"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert("Link copied to clipboard!");
              }}
              title="Copy link"
            >
              <svg
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <rect x="3" y="3" width="13" height="13" rx="2" />
              </svg>
            </button>
          </div>
          <div className="share-link-help">
            Save this link to access your photos anytime
          </div>
        </div>
      </div>

      {/* Photos Section */}
      <div className="user-content">
        <div className="photos-section-header">
          <div>
            <h2 className="photos-section-title">Your Photos</h2>
            <p className="photos-section-subtitle">
              {photos.length > 0
                ? `Found ${photos.length} photo${
                    photos.length === 1 ? "" : "s"
                  } featuring you`
                : "No photos found yet. Check back later or refresh to see new photos."}
            </p>
          </div>
          {
            photos.length > 0 && (
              <div className="photos-section-button">
                <button
                  onClick={handleSelectAll}
                  className="btn btn-secondary"
                >
                  {photos.length === selectedPhotos.length ? (
                    <>
                      <svg
                        width="16"
                        height="16"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="4" fill="#2563eb" />
                        <path
                          d="M7 13l3 3 7-7"
                          stroke="#fff"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </svg>
                      Deselect All
                    </>
                  ) : (
                    <>
                      <svg
                        width="16"
                        height="16"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="4" />
                      </svg>
                      Select All
                    </>
                  )}
                </button>
                <button onClick={handleDownload} className="btn btn-primary">
                  <svg
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"
                    />
                  </svg>
                  Download
                </button>
              </div>
            )
          }
        </div>

        {photos.length > 0 ? (
          <div className="photo-grid">
            {photos.map((photo, index) => (
              <div
                key={index}
                className="photo-item fade-in"
                style={{ position: "relative" }}
              >
                <input
                  type="checkbox"
                  checked={selectedPhotos.includes(photo)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedPhotos((prev) => [...prev, photo]);
                    } else {
                      setSelectedPhotos((prev) =>
                        prev.filter((p) => p !== photo)
                      );
                    }
                  }}
                  style={{
                    position: "absolute",
                    top: "8px",
                    left: "8px",
                    zIndex: 2,
                    width: "15px",
                    height: "15px",
                  }}
                />
                <img
                  src={photo || "/placeholder.svg?height=200&width=200"}
                  alt={`Photo ${index + 1}`}
                  loading="lazy"
                />
                <div className="photo-item-footer">
                  <span className="photo-item-label">Photo {index + 1}</span>
                  <button
                    onClick={() => setSelectedImageIndex(index)}
                    className="photo-download-btn"
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="photos-empty">
            <div className="photos-empty-icon">
              <svg
                width="32"
                height="32"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3>No Photos Yet</h3>
            <p>
              Photos will appear here as they're uploaded and processed. This
              usually takes a few minutes after the event starts.
            </p>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="btn btn-primary"
            >
              {isRefreshing ? (
                <>
                  <div className="spinner"></div>
                  Checking...
                </>
              ) : (
                <>
                  <svg
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Check for Photos
                </>
              )}
            </button>
          </div>
        )}
      </div>
      {selectedImageIndex !== null && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedImageIndex(null)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Photo {selectedImageIndex + 1}</h2>
              <button
                className="modal-close"
                onClick={() => setSelectedImageIndex(null)}
                aria-label="Close"
              >
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="modal-body" style={{ textAlign: "center" }}>
              <img
                src={photos[selectedImageIndex]}
                alt={`Photo ${selectedImageIndex + 1}`}
                style={{
                  maxWidth: "100%",
                  maxHeight: "70vh",
                  borderRadius: "8px",
                }}
              />
              <div
                style={{
                  marginTop: "1rem",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <button
                  className="btn btn-secondary"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev! > 0 ? prev! - 1 : prev
                    )
                  }
                  disabled={selectedImageIndex === 0}
                >
                  ⬅ Prev
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev! < photos.length - 1 ? prev! + 1 : prev
                    )
                  }
                  disabled={selectedImageIndex === photos.length - 1}
                >
                  Next ➡
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
