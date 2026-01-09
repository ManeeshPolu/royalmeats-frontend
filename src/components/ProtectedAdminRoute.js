import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedAdminRoute({ children }) {
  const token = localStorage.getItem("adminToken");
  const admin = localStorage.getItem("admin");

  if (!token || !admin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
