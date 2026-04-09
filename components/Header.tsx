"use client"

import { useRouter } from "next/navigation"

export default function Header() {
  const router = useRouter()
  const username = typeof window !== "undefined" ? sessionStorage.getItem("name") : null

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("name")
      sessionStorage.removeItem("username")
    }
    router.push("/login")
  }

  return (
    <div className="header">
      <div className="header-content">
        <h1 className="header-logo">GroupFaces</h1>

        <div className="header-user">
          <div className="header-username">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {username}
          </div>

          <button className="btn btn-secondary" onClick={handleLogout}>
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
