import React, { useEffect, useState } from "react";
import adminApi from "../services/adminApi";

export default function AdminOrdersList() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);

  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(false);

    // Filters
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [communityFilter, setCommunityFilter] = useState("ALL");
  const [deliveryDayFilter, setDeliveryDayFilter] = useState("ALL");


  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAllDetailedOrders();
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to load admin orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ✅ Filtering Logic
  useEffect(() => {
  let result = [...orders];

  if (statusFilter !== "ALL") {
    result = result.filter((o) => o.status === statusFilter);
  }

  if (paymentFilter !== "ALL") {
    result = result.filter((o) => o.paymentStatus === paymentFilter);
  }
if (communityFilter !== "ALL") {
      result = result.filter(
        (o) =>
          o.community &&
          o.community.toLowerCase() === communityFilter.toLowerCase()
      );
    }

    if (deliveryDayFilter !== "ALL") {
      result = result.filter(
        (o) =>
          o.deliveryDay &&
          o.deliveryDay.toLowerCase() === deliveryDayFilter.toLowerCase()
      );
    }
  if (fromDate) {
    result = result.filter((o) => new Date(o.orderDate) >= new Date(fromDate));
  }

  if (toDate) {
    const endOfDay = new Date(toDate);
    endOfDay.setDate(endOfDay.getDate() + 1); // include full end date
    result = result.filter((o) => new Date(o.orderDate) < endOfDay);
  }

  setFilteredOrders(result);
}, [orders, statusFilter, paymentFilter,communityFilter,
    deliveryDayFilter, fromDate, toDate]);

  const handleUpdate = async (orderId, data) => {
  try {
    // ✅ Update frontend state immediately
    setOrders((prevOrders) =>
      prevOrders.map((summary) => ({
        ...summary,
        items: summary.items.map((item) =>
          item.id === orderId ? { ...item, ...data } : item
        ),
      }))
    );

    // ✅ Then sync with backend
    await adminApi.updateOrder(orderId, data);
    await loadOrders(); // refresh from backend to stay consistent
  } catch (err) {
    console.error("Update failed:", err);
    alert("Failed to update order.");
  }
};

  const handleGroupStatusChange = async (transactionId, newStatus) => {
    try {
      const orderGroup = orders.find((o) => o.transactionId === transactionId);
      if (!orderGroup) return;

      await Promise.all(
        orderGroup.items.map((i) =>
          adminApi.updateOrder(i.id, {
            status: newStatus,
            updateSummaryStatus: true,
          })
        )
      );
      await loadOrders();
    } catch (err) {
      console.error("Failed to update group status", err);
    }
  };

  const handlePaymentChange = async (transactionId, field, value) => {
    try {
      const orderGroup = orders.find((o) => o.transactionId === transactionId);
      if (!orderGroup) return;

      // just patch one item (doesn't matter which) to update summary
      const sampleOrderId = orderGroup.items[0].id;
      await adminApi.updateOrder(sampleOrderId, {
        [field]: value,
        updateSummaryStatus: true,
      });
      await loadOrders();
    } catch (err) {
      console.error("Failed to update payment", err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "DELIVERED":
        return "green";
      case "READY":
        return "orange";
      case "OUT_FOR_DELIVERY":
        return "#6f42c1";
      default:
        return "#1976d2";
    }
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>📦 Customer Orders (Grouped by Transaction)</h3>


      {/* 🔹 FILTER BAR */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "15px",
          padding: "10px",
          background: "#f9f9f9",
          borderRadius: "8px",
          marginBottom: "20px",
          border: "1px solid #ddd",
        }}
      >
        <div>
          <label>From: </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            style={{ padding: "5px" }}
          />
        </div>
        <div>
          <label>To: </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            style={{ padding: "5px" }}
          />
        </div>

        <div>
          <label>Order Status: </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "5px" }}
          >
            <option value="ALL">All</option>
            <option value="RECEIVED">RECEIVED</option>
            <option value="READY">READY</option>
            <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
            <option value="DELIVERED">DELIVERED</option>
          </select>
        </div>

        <div>
          <label>Payment: </label>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            style={{ padding: "5px" }}
          >
            <option value="ALL">All</option>
            <option value="PENDING">PENDING</option>
            <option value="PAID">PAID</option>
            <option value="REFUNDED">REFUNDED</option>
          </select>
        </div>

        {/* 🏘️ Community Filter */}
        <div>
          <label>Community: </label>
          <select
            value={communityFilter}
            onChange={(e) => setCommunityFilter(e.target.value)}
            style={{ padding: "5px" }}
          >
            <option value="ALL">All</option>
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

        {/* 🚚 Delivery Day Filter */}
        <div>
          <label>Delivery Day: </label>
          <select
            value={deliveryDayFilter}
            onChange={(e) => setDeliveryDayFilter(e.target.value)}
            style={{ padding: "5px" }}
          >
            <option value="ALL">All</option>
            <option value="SATURDAY EVENING">SATURDAY EVENING</option>
            <option value="SUNDAY MORNING">SUNDAY MORNING</option>
            <option value="OTHER DAY">OTHER DAY</option>
          </select>
        </div>

        <button
          onClick={() => {
            setFromDate("");
            setToDate("");
            setStatusFilter("ALL");
            setPaymentFilter("ALL");
            setFilteredOrders(orders);
          }}
          style={{
            background: "#1976d2",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "6px 10px",
            cursor: "pointer",
          }}
        >
          Clear Filters
        </button>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        filteredOrders.map((summary) => (
          <div
            key={summary.transactionId}
            style={{
              border: "1px solid #ccc",
              borderRadius: "10px",
              marginBottom: "20px",
              background: "#fff",
              boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
              transition: "0.3s",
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
                  expanded === summary.transactionId ? null : summary.transactionId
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
                  <br />
                  📞 {summary.mobile || "—"} | 🏘️ {summary.community || "—"} | 🚚{" "}
                  {summary.deliveryDay || "—"}
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "12px", color: "#444" }}>
  💳 {summary.paymentStatus} ({summary.paymentMethod})
</div>
                <b>${summary.totalAmount.toFixed(2)}</b>
                <div style={{ fontSize: "12px", color: "#777" }}>
                  {summary.orderDate
                    ? new Date(summary.orderDate.replace(" ", "T")).toLocaleString()
                    : "—"}
                </div>
              </div>
          

              

            </div>

            {/* EXPANDED VIEW */}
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
                        <td>
                          <input
                            type="number"
  min="0"
  step="0.01"
  value={item.quantity}
  onChange={(e) =>
    setFilteredOrders((prev) =>
      prev.map((summary) =>
        summary.transactionId === item.transactionId
          ? {
              ...summary,
              items: summary.items.map((it) =>
                it.id === item.id
                  ? { ...it, quantity: parseFloat(e.target.value) || 0 }
                  : it
              ),
            }
          : summary
      )
    )
  }
  onBlur={(e) =>
    handleUpdate(item.id, { quantity: parseFloat(e.target.value) || 0 })
  }
                            style={{
                              width: "80px",
                              padding: "4px",
                              textAlign: "center",
                            }}
                          />
                        </td>
                        <td>${item.pricePerLB?.toFixed(2)}</td>
                        <td>${item.totalPrice?.toFixed(2)}</td>
                        <td>
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleUpdate(item.id, { status: e.target.value })
                            }
                            style={{
                              padding: "4px",
                              borderRadius: "4px",
                            }}
                          >
                            <option value="RECEIVED">RECEIVED</option>
                            <option value="READY">READY</option>
                            <option value="OUT_FOR_DELIVERY">
                              OUT_FOR_DELIVERY
                            </option>
                            <option value="DELIVERED">DELIVERED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Group-level actions */}
                <div
                  style={{
                    marginTop: "15px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  {/* Status Update */}
                  <div>
                    <label>Update Whole Order: </label>
                    <select
                      defaultValue={summary.status}
                      onChange={(e) =>
                        handleGroupStatusChange(
                          summary.transactionId,
                          e.target.value
                        )
                      }
                      style={{
                        marginLeft: "8px",
                        padding: "5px",
                        borderRadius: "5px",
                      }}
                    >
                      <option value="RECEIVED">RECEIVED</option>
                      <option value="READY">READY</option>
                      <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                    </select>
                  </div>

                  {/* Payment Update */}
                  <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                    <div>
                      <label>Payment Status: </label>
                      <select
                        value={summary.paymentStatus || "PENDING"}
                        onChange={(e) =>
                          handlePaymentChange(
                            summary.transactionId,
                            "paymentStatus",
                            e.target.value
                          )
                        }
                        style={{
                          marginLeft: "5px",
                          padding: "5px",
                          borderRadius: "5px",
                        }}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="REFUNDED">REFUNDED</option>
                      </select>
                    </div>

                    <div>
                      <label>Method: </label>
                      <select
                        value={summary.paymentMethod || "CASH"}
                        onChange={(e) =>
                          handlePaymentChange(
                            summary.transactionId,
                            "paymentMethod",
                            e.target.value
                          )
                        }
                        style={{
                          marginLeft: "5px",
                          padding: "5px",
                          borderRadius: "5px",
                        }}
                      >
                        <option value="CASH">CASH</option>
                        <option value="ONLINE">ONLINE</option>
                        <option value="CARD">CARD</option>
                      </select>
                    </div>
                  </div>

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
