import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import useDisableBackNavigation from "../hooks/useDisableBackNavigation";

export default function CheckoutPage({ items, onBack, onClearCart }) {
  useDisableBackNavigation();

  const user = JSON.parse(localStorage.getItem("user"));
  const [address, setAddress] = useState(user?.address || "");
  const [mobile, setMobile] = useState(user?.mobile || "");
  const [community, setCommunity] = useState("OTHERS");
  const [deliveryDay, setDeliveryDay] = useState("SUNDAY MORNING");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onClearCart();
    navigate("/", { replace: true });
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.getUserByEmail(user.email);
        if (res.data) {
          setAddress(res.data.address || "");
          setMobile(res.data.mobile || "");
        }
      } catch (err) {
        console.error("Failed to fetch user info:", err);
      }
    };
    if (user?.email) fetchUser();
  }, [user?.email]);

  const placeOrder = async () => {
    try {
      if (!mobile.trim()) {
        setMessage("⚠️ Please enter your mobile number.");
        return;
      }
      if (!address.trim()) {
        setMessage("⚠️ Please enter your delivery address.");
        return;
      }

      const orders = items.map((i) => ({
        ...i,
        customerId: user.id,
        deliveryAddress: address,
        mobile,
        community,
        deliveryDay,
      }));

      await api.placeBulkOrders(orders);
      onClearCart();
      navigate("/order-success", { replace: true });
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to place order");
    }
  };

  const total = items.reduce((acc, i) => acc + i.totalPrice, 0);

  return (
    <div style={{ padding: "20px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Review Your Order</h2>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "6px 12px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {/* Order List */}
      <ul>
        {items.map((i, idx) => (
          <li key={idx}>
            {i.meatName} - {i.quantity} lbs (${i.totalPrice.toFixed(2)})
          </li>
        ))}
      </ul>

      <h4>Total: ${total.toFixed(2)}</h4>

      {/* Delivery Details */}
      <div style={{ marginTop: "20px" }}>
        <h3>Delivery Details</h3>

        {/* Address */}
        <div style={{ marginTop: "10px" }}>
          <label style={{ fontWeight: "bold" }}>Address:</label>
          <br />
          <textarea
            rows="3"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            style={{ width: "300px" }}
          />
        </div>

        {/* Mobile Number */}
        <div style={{ marginTop: "15px" }}>
          <label style={{ fontWeight: "bold" }}>Mobile Number:</label>
          <br />
          <input
            type="tel"
            placeholder="Enter your mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            style={{ width: "300px", padding: "5px" }}
          />
        </div>

        {/* Community Dropdown */}
        <div style={{ marginTop: "15px" }}>
          <label style={{ fontWeight: "bold" }}>Community:</label>
          <br />
          <select
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            style={{ width: "300px", padding: "5px" }}
          >
            <option value="SUNSET POINTE">SUNSET POINTE</option>
            <option value="WINDSONGRANCH">WINDSONGRANCH</option>
            <option value="LEXINGTON">LEXINGTON</option>
            <option value="BRENTWOOD">BRENTWOOD</option>
            <option value="FRISCO HILLS">FRISCO HILLS</option>
            <option value="NORTHWOOD MANOR">NORTHWOOD MANOR</option>
            <option value="DOVECREEK">DOVECREEK</option>
            <option value="COLLINSBROOK">COLLINSBROOK</option>
            <option value="OTHERS">OTHERS</option>
          </select>
        </div>

        {/* Delivery Day Dropdown */}
        <div style={{ marginTop: "15px" }}>
          <label style={{ fontWeight: "bold" }}>Preferred Delivery Day:</label>
          <br />
          <select
            value={deliveryDay}
            onChange={(e) => setDeliveryDay(e.target.value)}
            style={{ width: "300px", padding: "5px" }}
          >
            <option value="SATURDAY EVENING">SATURDAY EVENING</option>
            <option value="SUNDAY MORNING">SUNDAY MORNING</option>
            <option value="OTHER DAY">OTHER DAY</option>
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ marginTop: "30px" }}>
        <button
          onClick={onBack}
          style={{
            marginRight: "10px",
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          ← Back to Order Page
        </button>

        <button
          onClick={placeOrder}
          style={{
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Place Order
        </button>
      </div>

      {message && <p style={{ marginTop: "10px", color: "red" }}>{message}</p>}
    </div>
  );
}
