"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ReactCardFlip from "react-card-flip";
import { supabase } from "@/lib/supabase/supabaseClient";
import countryCodes from "@/lib/CountryCodes.json";
import { ChevronDown } from "lucide-react";

export default function Login() {
  const [loginDetails, setLoginDetails] = useState({
    email: "",
    password: "",
  });
  const [signupDetails, setSignupDetails] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    location: "",
  });
  const [otpCode, setOtpCode] = useState("");
  const [showOtpField, setShowOtpField] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [locationLoading, setLocationLoading] = useState(false);
  const [selected, setSelected] = useState(
    countryCodes.find((c) => c.code === "US")
  );
  const [open, setOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const username = sessionStorage.getItem("username");
    if (username) {
      router.push("/events");
    }
  }, [router]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const getCurrentLocation = async () => {
    setLocationLoading(true);

    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const data = await response.json();

          if (data && data.address) {
            const { city, town, village, state, country } = data.address;
            const locationName = city || town || village || "Unknown City";
            const locationString = `${locationName}, ${
              state || "Unknown State"
            }, ${country || "Unknown Country"}`;

            setSignupDetails((prev) => ({
              ...prev,
              location: locationString,
            }));
          } else {
            setSignupDetails((prev) => ({
              ...prev,
              location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
            }));
          }
        } catch (error) {
          console.error("Error getting location name:", error);
          setSignupDetails((prev) => ({
            ...prev,
            location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          }));
        }

        setLocationLoading(false);
      },
      (error) => {
        console.error("Error getting location:", error);
        alert(
          "Unable to get your location. Please try again or enter manually."
        );
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const response = await fetch("/api/admin");
    const data = await response.json();
    if (Array.isArray(data)) {
      const admin = data.find((admin) => admin.email === loginDetails.email);
      if (admin) {
        if (admin.password === loginDetails.password) {
          sessionStorage.setItem("username", admin.id);
          sessionStorage.setItem("name", admin.name);
          router.push("/events");
        } else {
          alert("Incorrect password, please try again.");
        }
      } else {
        alert("No account found with this email, please sign up.");
      }
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (signupDetails.password !== signupDetails.confirmPassword) {
      alert("Passwords do not match, please try again.");
      setIsLoading(false);
      return;
    }

    const response = await fetch("/api/admin");
    const data = await response.json();
    if (Array.isArray(data)) {
      const existingAdmin = data.find(
        (admin) => admin.email === signupDetails.email
      );
      const registeredNumber = data.find(
        (admin) => admin.phone === `${selected?.dial_code}${signupDetails.phone}`
      )
      if (existingAdmin) {
        alert("Email already registered, please sign in");
        setSignupDetails({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
          phone: "",
          location: "",
        });
        setShowOtpField(false);
        setOtpSent(false);
        setIsFlipped(false);
        setIsLoading(false);
        return;
      }
      if (registeredNumber) {
        alert("Phone already registered, please sign in");
        setSignupDetails({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
          phone: "",
          location: "",
        });
        setShowOtpField(false);
        setOtpSent(false);
        setIsFlipped(false);
        setIsLoading(false);
        return;
      }
    }

    await sendOtp();
    setIsLoading(false);
  };

  const sendOtp = async () => {
    try {
      const { error } = await supabase.auth.signInWithOtp({ email: signupDetails.email });

      if (error) {
        alert("Error sending OTP: " + error.message);
        return;
      }

      setShowOtpField(true);
      setOtpSent(true);
      setResendTimer(60);
      alert("OTP sent to your email. Please check and enter the code.");
    } catch (error) {
      alert("Error sending OTP. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    await sendOtp();
    setIsLoading(false);
  };

  const handleOtpVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: signupDetails.email,
        token: otpCode,
        type: "email",
      });

      if (error) {
        alert("Invalid OTP. Please try again.");
        setIsLoading(false);
        return;
      }

      const newAdmin = {
        name: signupDetails.name,
        email: signupDetails.email,
        password: signupDetails.password,
        phone: `${selected?.dial_code}${signupDetails.phone}`,
        location: signupDetails.location,
      };

      const createResponse = await fetch("/api/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newAdmin),
      });

      if (createResponse.ok) {
        alert("Account created successfully! Please login.");
        setSignupDetails({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
          phone: "",
          location: "",
        });
        setOtpCode("");
        setShowOtpField(false);
        setOtpSent(false);
        setResendTimer(0);
        setIsFlipped(false);
      } else {
        alert("Error creating account. Please try again.");
      }
    } catch (error) {
      alert("Error verifying OTP. Please try again.");
    }

    setIsLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="login-hero-content">
          <h1>GroupFaces</h1>
          <p>
            Smart event photo management with AI-powered facial recognition.
            Never lose track of your memories again.
          </p>

          <div className="login-features">
            <div className="login-feature">
              <div className="login-feature-icon">
                <svg
                  width="24"
                  height="24"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3>Smart Photo Matching</h3>
                <p>AI finds your photos automatically</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <svg
                  width="24"
                  height="24"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <h3>Event Management</h3>
                <p>Organize events with QR codes</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <svg
                  width="24"
                  height="24"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3>Instant Access</h3>
                <p>Get your photos in real-time</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="login-form-container">
        <ReactCardFlip isFlipped={isFlipped} flipDirection="horizontal">
          <div className="login-form">
            <h2>Welcome back</h2>
            <p className="login-form-subtitle">
              Sign in to your account to continue
            </p>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={loginDetails.email}
                  onChange={(e) =>
                    setLoginDetails({ ...loginDetails, email: e.target.value })
                  }
                  placeholder="Enter your email"
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={loginDetails.password}
                  onChange={(e) =>
                    setLoginDetails({
                      ...loginDetails,
                      password: e.target.value,
                    })
                  }
                  placeholder="Enter your password"
                  disabled={isLoading}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={isLoading}
              >
                {isLoading ? <div className="spinner"></div> : "Sign In"}
              </button>
            </form>

            <div className="login-demo-info">
              New here?{" "}
              <strong
                className="auth-flip-link"
                onClick={() => setIsFlipped((prev) => !prev)}
              >
                Create an account
              </strong>{" "}
              to get started
            </div>
          </div>

          <div className="login-form">
            <h2>Create Account</h2>
            <p className="login-form-subtitle">Join us today</p>

            {!showOtpField ? (
              <form onSubmit={handleSignup}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={signupDetails.name}
                    onChange={(e) =>
                      setSignupDetails({
                        ...signupDetails,
                        name: e.target.value,
                      })
                    }
                    placeholder="Enter your name"
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button
                        onClick={() => setOpen(!open)}
                        className="btn-primary flex items-center gap-2 form-btn"
                      >
                        {selected?.dial_code}
                        <ChevronDown size={16} />
                      </button>
                      {open && (
                        <div className="absolute mt-1 w-64 z-50 max-h-72 overflow-y-auto">
                          {countryCodes.map((opt) => (
                            <div
                              key={opt.code}
                              onClick={() => {
                                setSelected(opt);
                                setOpen(false);
                              }}
                              className={`cursor-pointer px-4 py-3 ${
                                selected?.code === opt.code
                                  ? "bg-indigo-500"
                                  : "bg-gray-500"
                              }`}
                            >
                              <p
                                className={'mt-1 text-sm text-white'}
                              >
                                {opt.name} ({opt.dial_code})
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <input
                    type="tel"
                    className="form-control"
                    value={signupDetails.phone}
                    onChange={(e) =>
                      setSignupDetails({
                        ...signupDetails,
                        phone: e.target.value,
                      })
                    }
                    placeholder="Enter your phone"
                    disabled={isLoading}
                    required
                  />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={signupDetails.email}
                    onChange={(e) =>
                      setSignupDetails({
                        ...signupDetails,
                        email: e.target.value,
                      })
                    }
                    placeholder="Enter your email"
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Location</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      className="form-control"
                      value={signupDetails.location}
                      onChange={(e) =>
                        setSignupDetails({
                          ...signupDetails,
                          location: e.target.value,
                        })
                      }
                      placeholder="City, State, Country"
                      disabled={isLoading}
                      required
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={getCurrentLocation}
                      className="btn-primary form-btn"
                      style={{ fontSize: '12px' }}
                      disabled={isLoading || locationLoading}
                    >
                      {locationLoading ? (
                        <div
                          className="spinner"
                        ></div>
                      ) : (
                        "Get Location"
                      )}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={signupDetails.password}
                    onChange={(e) =>
                      setSignupDetails({
                        ...signupDetails,
                        password: e.target.value,
                      })
                    }
                    placeholder="Enter your password"
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={signupDetails.confirmPassword}
                    onChange={(e) =>
                      setSignupDetails({
                        ...signupDetails,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Re-enter your password"
                    disabled={isLoading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  disabled={isLoading}
                >
                  {isLoading ? <div className="spinner"></div> : "Send OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpVerification}>
                <div className="form-group">
                  <label className="form-label">Enter OTP</label>
                  <input
                    type="text"
                    className="form-control"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter the 6-digit code sent to your email"
                    disabled={isLoading}
                    required
                    maxLength={6}
                  />
                  <small style={{ color: "#666", fontSize: "0.875rem" }}>
                    OTP sent to {signupDetails.email}
                  </small>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="spinner"></div>
                  ) : (
                    "Verify & Create Account"
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="btn"
                  style={{
                    width: "100%",
                    marginTop: "10px",
                    background: resendTimer > 0 ? "#f5f5f5" : "transparent",
                    border: "1px solid #ccc",
                    color: resendTimer > 0 ? "#999" : "#333",
                  }}
                  disabled={isLoading || resendTimer > 0}
                >
                  {resendTimer > 0
                    ? `Resend OTP in ${resendTimer}s`
                    : "Resend OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowOtpField(false);
                    setOtpSent(false);
                    setOtpCode("");
                    setResendTimer(0);
                  }}
                  className="btn"
                  style={{
                    width: "100%",
                    marginTop: "10px",
                    background: "transparent",
                    border: "1px solid #ccc",
                  }}
                  disabled={isLoading}
                >
                  Back to Form
                </button>
              </form>
            )}

            <div className="login-demo-info">
              Already have an account?{" "}
              <strong
                className="auth-flip-link"
                onClick={() => setIsFlipped((prev) => !prev)}
              >
                Click here
              </strong>{" "}
              to login
            </div>
          </div>
        </ReactCardFlip>
      </div>
    </div>
  );
}
