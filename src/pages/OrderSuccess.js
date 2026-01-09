import React from "react";
import { useNavigate } from "react-router-dom";
import useDisableBackNavigation from "../hooks/useDisableBackNavigation";

export default function OrderSuccess() {
    useDisableBackNavigation();

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
    window.location.reload(); // ✅ reset memory
  };
  const handleGoHome = () => {
    navigate("/order", { replace: true }); // ✅ replaces history entry
  };


  return (
    <div style={{ textAlign: "center", marginTop: "80px" }}>
      <h2>✅ Your order has been placed successfully!</h2>
      <p>Thank you for shopping with Royal Halal Meats.</p>

      <div style={{ marginTop: "30px" }}>
        <button
          onClick={handleGoHome}
          style={{
            backgroundColor: "#007bff",
            color: "white",
            padding: "10px 20px",
            marginRight: "10px",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Go Back Home
        </button>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#f44336",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
