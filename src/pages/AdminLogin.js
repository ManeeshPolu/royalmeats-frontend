import React, { useState } from "react";
import adminApi from "../services/adminApi";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await adminApi.login({ email, password });
    localStorage.setItem("adminToken", res.data.token);
    localStorage.setItem("admin", JSON.stringify(res.data.admin));
    alert("Admin login successful!");

    // ✅ Step 1: Navigate directly to dashboard (no history entry)
    window.location.replace("/admin/dashboard");

    // ✅ Step 2: After navigation loads, clean up residual history
    setTimeout(() => {
      try {
        // Push a stable base state
        window.history.pushState(null, "", "/admin/dashboard");
        // Prevent going back beyond dashboard
        if (window.history.length > 1) {
          window.history.go(-1 * (window.history.length - 1));
        }
      } catch (e) {
        console.warn("History flush skipped:", e);
      }
    }, 800); // small delay to allow page render

  } catch (err) {
    alert("Login failed! Please check credentials.");
    console.error(err);
  }
};


  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "100px auto",
        border: "1px solid #ccc",
        borderRadius: "10px",
        padding: "30px",
        textAlign: "center",
        backgroundColor: "#fafafa",
      }}
    >
      <h2>Store Admin Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            margin: "10px",
            padding: "8px",
            width: "90%",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            margin: "10px",
            padding: "8px",
            width: "90%",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        />
        <button
          type="submit"
          style={{
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "5px",
            cursor: "pointer",
            marginTop: "10px",
          }}
        >
          Login
        </button>
      </form>

      {/* 🔹 Switch back to Customer Login */}
      <p style={{ marginTop: "15px", color: "#555" }}>
        Are you a customer?{" "}
        <span
          onClick={() => navigate("/")}
          style={{
            color: "#007bff",
            cursor: "pointer",
            textDecoration: "underline",
            fontWeight: "500",
          }}
        >
          Go to Customer Login
        </span>
      </p>
    </div>
  );
}
