import React, { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await api.loginUser({ email, password });
      if (res.data && res.data.token) {
        const { token, user } = res.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        alert("Login successful!");
        navigate("/order", { replace: true });
      } else {
        alert("Invalid credentials");
      }
    } catch (err) {
      console.error("Login failed:", err);
      alert("Invalid credentials or server issue");
    }
  };

  return (
    <div
      className="login-container"
      style={{
        padding: "40px",
        maxWidth: "400px",
        margin: "80px auto",
        border: "1px solid #ccc",
        borderRadius: "10px",
        textAlign: "center",
        backgroundColor: "#fafafa",
      }}
    >
      <h2>Customer Login</h2>

      <form
        onSubmit={handleLogin}
        style={{ display: "flex", flexDirection: "column", gap: "10px" }}
      >
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          style={{
            marginTop: "10px",
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            padding: "10px 0",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Login
        </button>
      </form>

      <p style={{ marginTop: "15px" }}>
        Don’t have an account?{" "}
        <span
          onClick={() => navigate("/signup")}
          style={{
            color: "#007bff",
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          Sign up here
        </span>
      </p>
      <p style={{ marginTop: "10px" }}>
  <span
    onClick={() => navigate("/forgot-password")}
    style={{
      color: "#1976d2",
      cursor: "pointer",
      textDecoration: "underline",
    }}
  >
    Forgot Password?
  </span>
</p>


      {/* 🔹 Switch to Admin Login */}
      <p style={{ marginTop: "15px", color: "#555" }}>
        Store staff?{" "}
        <span
          onClick={() => navigate("/admin")}
          style={{
            color: "#d32f2f",
            cursor: "pointer",
            textDecoration: "underline",
            fontWeight: "500",
          }}
        >
          Switch to Admin Login
        </span>
      </p>
    </div>
  );
}
