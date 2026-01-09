import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import useDisableBackNavigation from "../hooks/useDisableBackNavigation";

export default function OrderPage({ onContinue, savedItems = [] }) {
  const toast1 = useDisableBackNavigation();
  const [meats, setMeats] = useState([]);
  const [selectedItems, setSelectedItems] = useState(savedItems);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartAnimate, setCartAnimate] = useState(false);
  const [toast, setToast] = useState(null);

  // 🧾 new states for previous orders drawer
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [previousOrders, setPreviousOrders] = useState([]);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  // ✅ Logout (restores normal navigation)
  const handleLogout = () => {
    localStorage.clear();
    window.onpopstate = null;
    navigate("/", { replace: true });
  };

  // ✅ Load meats list
  useEffect(() => {
    const loadMeats = async () => {
      try {
        const res = await api.getMeats();
        setMeats(res.data);
      } catch (err) {
        console.error("Failed to load meats", err);
      }
    };
    loadMeats();
  }, []);

  // ✅ HARD DISABLE BACK BUTTON + ALT+← + BACKSPACE
  useEffect(() => {
    const handlePopState = (event) => {
      event.preventDefault();
      window.history.pushState(null, "", window.location.href);
      alert("🔒 Back navigation disabled. Please use Logout to exit.");
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);

    const blockKeyNav = (e) => {
      if ((e.altKey && e.key === "ArrowLeft") || e.key === "Backspace") {
        e.preventDefault();
        alert("🔒 Back navigation disabled. Please use Logout to exit.");
      }
    };
    window.addEventListener("keydown", blockKeyNav);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", blockKeyNav);
    };
  }, []);

  // ✅ Add item to cart
  const addItem = (meat) => {
    const qty = prompt(`Enter quantity (lbs) for ${meat.name}:`);
    if (qty && qty > 0) {
      const item = {
        meatId: meat.id,
        meatName: meat.name,
        quantity: Number(qty),
        totalPrice: meat.pricePerLB * qty,
        customerId: user.id,
        deliveryAddress: user.address || "",
      };
      setSelectedItems((prev) => [...prev, item]);
      setCartOpen(true);
      showToast(`✅ Added ${qty} lbs of ${meat.name} to cart`);
    }
  };

  // ✅ Toast helper
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  // ✅ Remove cart item
  const removeItem = (index) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  // ✅ Animate cart icon
  useEffect(() => {
    if (selectedItems.length > 0) {
      setCartAnimate(true);
      const t = setTimeout(() => setCartAnimate(false), 500);
      return () => clearTimeout(t);
    }
  }, [selectedItems]);

  // 🧾 Load previous orders
  // 🧾 Load previous orders (using order_summary API)
const loadPreviousOrders = async () => {
  try {
    const res = await api.getOrderSummaryByCustomer(user.id);
    const sorted = res.data.sort(
      (a, b) => new Date(b.orderDate) - new Date(a.orderDate)
    );
    setPreviousOrders(sorted);
    setOrdersOpen(true);
  } catch (err) {
    console.error("Failed to load previous orders", err);
    alert("Could not load your previous orders.");
  }
};


  const total = selectedItems.reduce((acc, i) => acc + i.totalPrice, 0);

  return (
    <div style={{ padding: "20px" }}>
      {toast1} {/* ✅ mount toast visually */}

      {/* 🔹 Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <h2>Welcome, {user.name}</h2>

        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          {/* 🧾 My Orders */}
          <button
            onClick={loadPreviousOrders}
            style={{
              backgroundColor: "#1976d2",
              color: "white",
              border: "none",
              borderRadius: "5px",
              padding: "6px 12px",
              cursor: "pointer",
            }}
          >
            🧾 My Orders
          </button>

          {/* 🛒 Cart */}
          <div
            onClick={() => setCartOpen(!cartOpen)}
            style={{ position: "relative", cursor: "pointer", fontSize: "24px" }}
            title="View Cart"
          >
            🛒
            {selectedItems.length > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-10px",
                  backgroundColor: "#ff3b3b",
                  color: "white",
                  borderRadius: "50%",
                  width: "18px",
                  height: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "bold",
                  transform: cartAnimate ? "scale(1.3)" : "scale(1)",
                  transition: "transform 0.2s ease",
                }}
              >
                {selectedItems.length}
              </span>
            )}
          </div>

          {/* 🔒 Logout */}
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
      </div>

      {/* 🔹 Meat Cards */}
      <h3>Select Meats to Order</h3>
      {meats.length === 0 ? (
        <p>Loading available meats...</p>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "15px",
            flexWrap: "wrap",
            marginTop: "20px",
          }}
        >
          {meats.map((m) => (
            <div
              key={m.id}
              style={{
                border: "1px solid #ccc",
                padding: "10px",
                borderRadius: "8px",
                width: "180px",
                backgroundColor: "#f9f9f9",
                boxShadow: "1px 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <h4>{m.name}</h4>
              <p>${m.pricePerLB.toFixed(2)} / lb</p>
              <button
                onClick={() => addItem(m)}
                style={{
                  backgroundColor: "#4CAF50",
                  color: "white",
                  border: "none",
                  padding: "5px 10px",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Add
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 🧾 Previous Orders Drawer */}
      {/* 🧾 Previous Orders Drawer */}
{ordersOpen && (
  <div
    style={{
      position: "fixed",
      top: 0,
      right: 0,
      width: "450px",
      height: "100vh",
      backgroundColor: "#fff",
      boxShadow: "-3px 0 10px rgba(0,0,0,0.2)",
      padding: "20px",
      zIndex: 1200,
      overflowY: "auto",
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <h3>🧾 Your Previous Orders</h3>
      <button
        onClick={() => setOrdersOpen(false)}
        style={{
          border: "none",
          background: "transparent",
          fontSize: "20px",
          cursor: "pointer",
        }}
      >
        ✖
      </button>
    </div>

    {previousOrders.length === 0 ? (
  <p style={{ marginTop: "20px" }}>No previous orders found.</p>
) : (
  previousOrders.map((o) => (
    <div
      key={o.transactionId}
      style={{
        borderBottom: "1px solid #eee",
        padding: "10px 0",
        marginBottom: "10px",
      }}
    >
      <div style={{ fontWeight: "bold" }}>
        Order #{o.transactionId} –{" "}
        <span
          style={{
            color:
              o.status === "DELIVERED"
                ? "green"
                : o.status === "OUT_FOR_DELIVERY"
                ? "orange"
                : "#1976d2",
          }}
        >
          {o.status}
        </span>
      </div>

      <div style={{ fontSize: "13px", color: "#555" }}>
        Placed on: {new Date(o.orderDate).toLocaleString()}
      </div>

      <div style={{ marginTop: "5px", fontSize: "14px" }}>
        Total: <b>${o.totalAmount.toFixed(2)}</b>
      </div>

      <div style={{ fontSize: "13px", color: "#666" }}>
        Delivery: {o.deliveryAddress || "N/A"}
      </div>
      <div
      style={{
        fontSize: "13px",
        marginTop: "4px",
        color:
          o.paymentStatus === "PAID"
            ? "green"
            : o.paymentStatus === "REFUNDED"
            ? "gray"
            : "red",
        fontWeight: "500",
      }}
    >
      💳 {o.paymentStatus || "PENDING"} ({o.paymentMethod || "CASH"})
    </div>

      {/* 🧾 Item details */}
      <ul style={{ listStyle: "none", padding: "5px 0 0 0", margin: 0 }}>
        {o.items?.map((item) => (
          <li
            key={item.id}
            style={{
              fontSize: "14px",
              marginTop: "4px",
              borderLeft: "3px solid #eee",
              paddingLeft: "8px",
            }}
          >
            🥩 <b>{item.meatName}</b> – {item.quantity} lbs @ $
            {item.pricePerLB.toFixed(2)}/lb ={" "}
            <b>${(item.pricePerLB * item.quantity).toFixed(2)}</b>
          </li>
        ))}
      </ul>
    </div>
  ))
)}

  </div>
)}

      {/* Dim Background for Orders */}
      {ordersOpen && (
        <div
          onClick={() => setOrdersOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.3)",
            zIndex: 1100,
          }}
        />
      )}

      {/* 🔹 Cart Drawer */}
      {cartOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            width: "320px",
            height: "100vh",
            backgroundColor: "#fff",
            boxShadow: "-3px 0 10px rgba(0,0,0,0.2)",
            padding: "20px",
            zIndex: 1000,
            overflowY: "auto",
            transition: "transform 0.3s ease",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h3>Your Cart</h3>
            <button
              onClick={() => setCartOpen(false)}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "20px",
                cursor: "pointer",
              }}
            >
              ✖
            </button>
          </div>

          {selectedItems.length === 0 ? (
            <p style={{ marginTop: "20px" }}>Your cart is empty.</p>
          ) : (
            <>
              <ul style={{ listStyle: "none", padding: 0, marginTop: "10px" }}>
                {selectedItems.map((i, idx) => (
                  <li
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "8px",
                      borderBottom: "1px solid #eee",
                      paddingBottom: "6px",
                    }}
                  >
                    <div>
                      <strong>{i.meatName}</strong>
                      <div style={{ fontSize: "13px", color: "#555" }}>
                        {i.quantity} lbs – ${i.totalPrice.toFixed(2)}
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(idx)}
                      style={{
                        color: "#f44336",
                        background: "none",
                        border: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                      }}
                    >
                      🗑️
                    </button>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: "20px" }}>
                <h4>Total: ${total.toFixed(2)}</h4>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    onContinue(selectedItems);
                  }}
                  style={{
                    marginTop: "10px",
                    backgroundColor: "#1976d2",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "5px",
                    cursor: "pointer",
                    width: "100%",
                  }}
                >
                  Proceed to Checkout →
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Dim Background */}
      {cartOpen && (
        <div
          onClick={() => setCartOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.3)",
            zIndex: 999,
          }}
        />
      )}

      {/* ✅ Continue to Checkout (bottom button) */}
      {selectedItems.length > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            width: "100%",
            backgroundColor: "white",
            borderTop: "1px solid #ccc",
            boxShadow: "0 -2px 6px rgba(0,0,0,0.1)",
            padding: "10px 0",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <button
            onClick={() => onContinue(selectedItems)}
            style={{
              backgroundColor: "#1976d2",
              color: "white",
              border: "none",
              padding: "12px 40px",
              borderRadius: "30px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              transition: "background-color 0.3s ease",
            }}
          >
            Continue to Checkout →
          </button>
        </div>
      )}

      {/* ✅ Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "80px",
            right: "20px",
            backgroundColor: "#323232",
            color: "white",
            padding: "12px 20px",
            borderRadius: "6px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
            opacity: toast ? 1 : 0,
            transition: "opacity 0.5s ease, transform 0.5s ease",
            transform: toast ? "translateY(0)" : "translateY(20px)",
            zIndex: 2000,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
