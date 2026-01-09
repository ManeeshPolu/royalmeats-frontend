// src/hooks/useDisableBackNavigation.js
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Role-aware back navigation lock hook.
 * Works for both Customer and Admin dashboards.
 */
export default function useDisableBackNavigation(role = "customer") {
  const location = useLocation();
  const navigate = useNavigate();
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // ✅ track cleanup callbacks here
    const cleanupFns = [];

    // Define protected paths
    const protectedPaths =
      role === "admin"
        ? ["/admin/dashboard"]
        : ["/order", "/order/checkout", "/order-success"];

    const isProtected = protectedPaths.some((p) =>
      location.pathname.startsWith(p)
    );
    if (!isProtected) return;

    // Toast helper
    const triggerToast = () => {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    };

    const preventBack = () => {
      window.history.pushState(null, "", window.location.href);
      triggerToast();
    };

     // ✅ Trap browser back navigation only
    const handlePopState = (event) => {
      event.preventDefault();
      navigate(location.pathname, { replace: true });
      triggerToast();
      window.history.pushState(null, "", window.location.href);
    };

    // Push a dummy state immediately
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", preventBack);
    cleanupFns.push(() =>
      window.removeEventListener("popstate", preventBack)
    );

    

   // Trap keyboard shortcuts — but allow Backspace inside input or textarea
// Trap keyboard shortcuts — but allow Backspace inside input or textarea
const handleKey = (e) => {
  const tag = e.target.tagName.toLowerCase();
  const isEditable =
    tag === "input" || tag === "textarea" || e.target.isContentEditable;

  if (isEditable) return; // ✅ Let typing & backspace work normally

  if (
    (e.altKey && e.key === "ArrowLeft") ||
    (e.metaKey && e.key === "[") ||
    e.key === "Backspace"
  ) {
    e.preventDefault();
    triggerToast();
  }
};


    // Trap manual history navigation
    const blockHistoryBack = () => {
      navigate(location.pathname, { replace: true });
      triggerToast();
    };

    // Inject a dummy state to history
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKey);

    cleanupFns.push(() =>
      window.removeEventListener("popstate", handlePopState)
    );
    cleanupFns.push(() =>
      window.removeEventListener("keydown", handleKey)
    );

    // Monitor direct back() calls
    const originalBack = window.history.back;
    window.history.back = blockHistoryBack;
    cleanupFns.push(() => (window.history.back = originalBack));

    // Optional safeguard: prevent refresh exit
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    cleanupFns.push(() =>
      window.removeEventListener("beforeunload", handleBeforeUnload)
    );

    // 🚀 Admin only: reinforce back trap by pushing dummy state periodically
    if (role === "admin") {
      const interval = setInterval(() => {
        window.history.pushState(null, "", window.location.href);
      }, 1000);
      cleanupFns.push(() => clearInterval(interval));
    }

    // ✅ Cleanup
    return () => {
      cleanupFns.forEach((fn) => fn && fn());
    };
  }, [location.pathname, navigate, role]);

  return (
    showToast && (
      <div
        style={{
          position: "fixed",
          bottom: "40px",
          right: "20px",
          backgroundColor: "#333",
          color: "white",
          padding: "12px 20px",
          borderRadius: "6px",
          fontSize: "14px",
          boxShadow: "0 3px 8px rgba(0,0,0,0.3)",
          opacity: 0.95,
          zIndex: 9999,
          animation: "fadeInOut 2s ease",
        }}
      >
        🔒 Back navigation disabled — use Logout to exit
      </div>
    )
  );
}
