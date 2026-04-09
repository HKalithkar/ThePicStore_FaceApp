"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function StartPage() {
  const router = useRouter()

  useEffect(() => {
    const username = sessionStorage.getItem("username")
    if (!username) {
      router.push("/login")
    } else {
      router.push("/events")
    }
  }, [router])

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
