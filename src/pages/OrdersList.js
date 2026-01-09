import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.getOrderSummaryByCustomer(user.id);
        setOrders(res.data);
      } catch (err) {
        console.error("Failed to fetch order summaries", err);
      }
    };

    if (user) fetchOrders();
  }, [user]);

  return (
    <div style={{ marginTop: "20px" }}>
      <h2>🧾 Your Orders</h2>

      {orders.length === 0 ? (
        <p>No previous orders found.</p>
      ) : (
        orders.map((summary) => (
          <div
            key={summary.transactionId}
            style={{
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "12px 16px",
              marginBottom: "15px",
              background: "#fafafa",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <b>
                  Order #{summary.transactionId} — {user?.name}
                </b>
                <div style={{ fontSize: "13px", color: "#555" }}>
                  {new Date(summary.orderDate).toLocaleString()}
                </div>
                <div style={{ fontSize: "13px", color: "#777" }}>
                  📍 {summary.deliveryAddress}
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
  <b>${summary.totalAmount.toFixed(2)}</b>
  <div
    style={{
      fontSize: "13px",
      color:
        summary.status === "DELIVERED"
          ? "green"
          : summary.status === "READY"
          ? "orange"
          : "#1976d2",
    }}
  >
    {summary.status}
  </div>

  {/* ✅ Add this section */}
  <div style={{ fontSize: "12px", color: "#444" }}>
    💳 {summary.paymentStatus || "PENDING"} ({summary.paymentMethod || "CASH"})
  </div>
</div>

            </div>

            {/* Optional: List individual items */}
            {summary.items && summary.items.length > 0 && (
              <table
                border="1"
                cellPadding="6"
                style={{
                  borderCollapse: "collapse",
                  width: "100%",
                  marginTop: "10px",
                  fontSize: "14px",
                }}
              >
                <thead style={{ background: "#f3f4f6" }}>
                  <tr>
                    <th>Meat</th>
                    <th>Qty (lbs)</th>
                    <th>Price/lb</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.meatName || `Meat #${item.meatId}`}</td>
                      <td>{item.quantity.toFixed(2)}</td>
                      <td>${item.pricePerLB?.toFixed(2) || "-"}</td>
                      <td>${item.totalPrice?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))
      )}
    </div>
  );
}
