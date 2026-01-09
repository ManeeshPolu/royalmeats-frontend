// src/pages/OrderFlow.js
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import OrderPage from "../components/OrderPage";
import CheckoutPage from "../components/CheckoutPage";

export default function OrderFlow() {
  const [selectedItems, setSelectedItems] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ determine step based on URL
  const step = location.pathname.includes("/checkout") ? 2 : 1;

  // ✅ Load saved cart when user returns
  useEffect(() => {
    const saved = localStorage.getItem("selectedItems");
    if (saved) setSelectedItems(JSON.parse(saved));
  }, []);

  // ✅ Save cart automatically on every change
  useEffect(() => {
    localStorage.setItem("selectedItems", JSON.stringify(selectedItems));
  }, [selectedItems]);

  // ✅ Auto logout after 30 minutes
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      alert("Session expired. Please log in again.");
      navigate("/", { replace: true });
    }, 30 * 60 * 1000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div>
      {step === 1 && (
        <OrderPage
          savedItems={selectedItems}
          onContinue={(items) => {
            setSelectedItems(items);
            navigate("/order/checkout"); // ✅ update URL for browser history
          }}
        />
      )}

      {step === 2 && (
        <CheckoutPage
          items={selectedItems}
          onBack={() => navigate("/order")} // ✅ return via URL, not just state
          onClearCart={() => {
            setSelectedItems([]);
            localStorage.removeItem("selectedItems");
          }}
        />
      )}
    </div>
  );
}
