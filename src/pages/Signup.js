import React, { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await api.registerUser(formData);
      if (res.status === 200 || res.status === 201) {
        alert("✅ Signup successful! Please log in to continue.");
        navigate("/", { replace: true }); // redirect to login
      }
    } catch (err) {
      console.error("Signup failed:", err);
      if (err.response && err.response.status === 409) {
        alert("❌ Email already exists. Please use a different one.");
      } else {
        alert("Signup failed. Please try again.");
      }
    }
  };

  return (
    <div
      className="signup-container"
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
      <h2>Create Your Account</h2>

      <form
        onSubmit={handleSignup}
        style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }}
      >
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
          style={{ padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
          style={{ padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          style={{ padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
        />

        <textarea
          name="address"
          placeholder="Delivery Address"
          value={formData.address}
          onChange={handleChange}
          rows="3"
          required
          style={{
            padding: "8px",
            borderRadius: "5px",
            border: "1px solid #ccc",
            resize: "none",
          }}
        />

        <button
          type="submit"
          style={{
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            padding: "10px",
            borderRadius: "5px",
            cursor: "pointer",
            marginTop: "10px",
          }}
        >
          Sign Up
        </button>
      </form>

      <p style={{ marginTop: "15px" }}>
        Already have an account?{" "}
        <span
          onClick={() => navigate("/")}
          style={{
            color: "#007bff",
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          Login here
        </span>
      </p>
    </div>
  );
}
