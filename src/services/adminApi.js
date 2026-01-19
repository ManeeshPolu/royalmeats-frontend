import axios from "axios";

// const BASE_URL = "http://localhost:8080/api/admin";
// const ORDERS_URL = "http://localhost:8080/api/orders"; // direct order endpoints
const API_HOST = process.env.REACT_APP_API_BASE_URL;

const BASE_URL = `${API_HOST}/api/admin`;
const ORDERS_URL = `${API_HOST}/api/orders`;


const adminApi = {
  // 🔹 Auth + Users
  login: (data) => axios.post(`${BASE_URL}/login`, data),
  getUsers: () => axios.get(`${BASE_URL}/users`),

  // 🔹 Orders (existing)
  getOrders: (filter, status) => {
    let url = `${BASE_URL}/orders`;
    if (filter) url += `?filter=${filter}`;
    if (status) url += `?status=${status}`;
    return axios.get(url);
  },

  updateOrderStatus: (id, status) =>
    axios.put(`${BASE_URL}/orders/${id}/status`, { status }),

   // 🔹 Delivery
  getReadyOrders: () => axios.get(`${BASE_URL}/delivery/orders`),
  markDelivered: (id) => axios.put(`${BASE_URL}/delivery/orders/${id}/deliver`),

  // ✅ Detailed grouped admin view
  getAllDetailedOrders: () => axios.get(`${ORDERS_URL}/admin/all`),

  // ✅ Update actual weight, address, or status
  updateOrder: (orderId, data) =>
    axios.patch(`${ORDERS_URL}/${orderId}/update-weight`, data),
};

export default adminApi;
