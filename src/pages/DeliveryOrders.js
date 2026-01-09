import React, { useEffect, useState } from "react";
import adminApi from "../services/adminApi";

export default function DeliveryOrders() {
  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      // 🧩 Reuse admin detailed endpoint for grouped orders
      const res = await adminApi.getAllDetailedOrders();
      // only show READY or OUT_FOR_DELIVERY
      const filtered = res.data.filter(
        (o) =>
          o.status === "READY" || o.status === "OUT_FOR_DELIVERY"
      );
      setOrders(filtered);
    } catch (err) {
      console.error("Failed to fetch delivery orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const markDelivered = async (transactionId) => {
    try {
      const orderGroup = orders.find(
        (o) => o.transactionId === transactionId
      );
      if (!orderGroup) return;

      // Mark all items inside this transaction as delivered
      await Promise.all(
        orderGroup.items.map((item) =>
          adminApi.updateOrder(item.id, {
            status: "DELIVERED",
            updateSummaryStatus: true,
          })
        )
      );

      alert(`✅ Order ${transactionId} marked as delivered`);
      await loadOrders();
    } catch (err) {
      console.error("Error marking delivered", err);
      alert("Failed to mark delivered");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "READY":
        return "orange";
      case "OUT_FOR_DELIVERY":
        return "#6f42c1";
      case "DELIVERED":
        return "green";
      default:
        return "#1976d2";
    }
  };

  const formatDate = (d) => {
    if (!d) return "—";
    const date = new Date(d);
    return isNaN(date.getTime()) ? "—" : date.toLocaleString();
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>🚚 Orders Ready for Delivery</h3>

      {loading ? (
        <p>Loading delivery orders...</p>
      ) : orders.length === 0 ? (
        <p>No ready or out-for-delivery orders.</p>
      ) : (
        orders.map((summary) => (
          <div
            key={summary.transactionId}
            style={{
              border: "1px solid #ccc",
              borderRadius: "10px",
              marginBottom: "20px",
              background: "#fff",
              boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
            }}
          >
            {/* HEADER */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 16px",
                background: "#f9f9f9",
                borderBottom: "1px solid #eee",
                cursor: "pointer",
              }}
              onClick={() =>
                setExpanded(
                  expanded === summary.transactionId
                    ? null
                    : summary.transactionId
                )
              }
            >
              <div>
                <b>Order #{summary.transactionId}</b> —{" "}
                <span style={{ color: getStatusColor(summary.status) }}>
                  {summary.status}
                </span>
                <div style={{ fontSize: "13px", color: "#555" }}>
                  {summary.customerName} — {summary.deliveryAddress}
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <b>${summary.totalAmount.toFixed(2)}</b>
                <div style={{ fontSize: "12px", color: "#777" }}>
                  {formatDate(summary.orderDate)}
                </div>
              </div>
            </div>

            {/* EXPANDED ITEMS */}
            {expanded === summary.transactionId && (
              <div style={{ padding: "10px 20px 15px" }}>
                <table
                  border="1"
                  cellPadding="8"
                  style={{
                    borderCollapse: "collapse",
                    width: "100%",
                    fontSize: "14px",
                  }}
                >
                  <thead style={{ background: "#f3f4f6" }}>
                    <tr>
                      <th>Meat</th>
                      <th>Qty (lbs)</th>
                      <th>Price/lb</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.meatName}</td>
                        <td>{item.quantity}</td>
                        <td>${item.pricePerLB?.toFixed(2)}</td>
                        <td>${item.totalPrice?.toFixed(2)}</td>
                        <td style={{ color: getStatusColor(item.status) }}>
                          {item.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Action */}
                <div
                  style={{
                    marginTop: "15px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <button
                    onClick={() => markDelivered(summary.transactionId)}
                    style={{
                      backgroundColor: "#28a745",
                      color: "white",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    ✅ Mark as Delivered
                  </button>
                  <b>Total: ${summary.totalAmount.toFixed(2)}</b>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
