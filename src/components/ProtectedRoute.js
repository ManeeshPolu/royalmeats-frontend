// src/components/ProtectedRoute.js
import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  const location = useLocation();

  // 🔒 Completely lock browser back navigation on specific pages
  useEffect(() => {
    if (
      token &&
      user &&
      (location.pathname.startsWith("/order") ||
        location.pathname.startsWith("/order-success"))
    ) {
      // Step 1: wipe current history state
      window.history.pushState(null, "", window.location.href);

      // Step 2: on any back attempt, re-push and warn
      const blockBack = () => {
        window.history.pushState(null, "", window.location.href);
        alert("🔒 You cannot go back on this page. Please use Logout to exit.");
      };
      window.addEventListener("popstate", blockBack);

      // Step 3: disable ALT+←, CMD+[, Backspace
      const blockKeyNav = (e) => {
        if (
          (e.altKey && e.key === "ArrowLeft") ||
          (e.metaKey && e.key === "[")
        ) {
          e.preventDefault();
          alert("🔒 Back navigation disabled. Please use Logout.");
        }
      };
      window.addEventListener("keydown", blockKeyNav);

      // Step 4: intercept history back call directly
      const originalBack = window.history.back;
      window.history.back = function () {
        alert("🔒 Back navigation disabled.");
        window.history.pushState(null, "", window.location.href);
      };

      // Step 5: constantly maintain dummy state
      const interval = setInterval(() => {
        window.history.pushState(null, "", window.location.href);
      }, 1500);

      // cleanup
      return () => {
        window.removeEventListener("popstate", blockBack);
        window.removeEventListener("keydown", blockKeyNav);
        window.history.back = originalBack;
        clearInterval(interval);
      };
    }
  }, [token, user, location.pathname]);

  // Redirect if unauthenticated
  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
