import axios from "axios";

// const API_BASE_URL = "http://localhost:8080/api";
const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api`;


// ✅ Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// ✅ Add interceptor to include JWT token in all requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ Define API methods
export const registerUser = (data) => apiClient.post("/users/signup", data);
export const loginUser = (data) => apiClient.post("/users/login", data);
export const getUserByEmail = (email) => apiClient.get(`/users/email/${email}`);
export const getMeats = () => apiClient.get("/meats");
export const placeOrder = (data) => apiClient.post("/orders", data);
export const placeBulkOrders = (data) => apiClient.post("/orders/bulk", data);
export const getOrdersByCustomer = (id) => apiClient.get(`/orders/${id}`);
export const getAllOrders = () => apiClient.get("/orders");
// 🧾 Fetch grouped order summaries for a customer
export const getOrderSummaryByCustomer = (id) =>
  apiClient.get(`/order-summary/${id}`);



const api = {
  registerUser,
  loginUser,
  getUserByEmail,
  getMeats,
  placeOrder,
  placeBulkOrders,
  getOrdersByCustomer,
  getAllOrders,
  getOrderSummaryByCustomer,
   // ✅ FIXED: use apiClient instead of axios (so it calls port 8080)
  forgotPassword: (data) => apiClient.post("/users/forgot-password", data),
  resetPassword: (data) => apiClient.post("/users/reset-password", data),

};

export default api;
