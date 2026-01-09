import React, { useState } from "react";
import AdminOrdersList from "./AdminOrdersList";
import UsersList from "./UsersList";
import DeliveryOrders from "./DeliveryOrders";
import { useNavigate } from "react-router-dom";
import useDisableBackNavigation from "../hooks/useDisableBackNavigation"; 

export default function AdminDashboard() {
  const [tab, setTab] = useState("orders");
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin"));
    const toast = useDisableBackNavigation("admin"); // ✅ call here

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/admin", { replace: true });
  };

  return (
    <div style={{ padding: "20px" }}>
         {toast} {/* ✅ mount toast */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Royal Halal Meats – Admin Dashboard</h2>
        <button
          onClick={logout}
          style={{
            background: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "8px 12px",
          }}
        >
          Logout
        </button>
      </div>

      <p>Welcome, {admin?.name}</p>

      <div style={{ marginTop: "20px", marginBottom: "20px" }}>
        <button onClick={() => setTab("orders")}>📦 Orders</button>
        <button onClick={() => setTab("users")}>👥 Users</button>
        <button onClick={() => setTab("delivery")}>🚚 Delivery</button>
      </div>

      {tab === "orders" && <AdminOrdersList />}
      {tab === "users" && <UsersList />}
      {tab === "delivery" && <DeliveryOrders />}
    </div>
    
  );
}
