import React, { useEffect, useState, useMemo } from "react";
import adminApi from "../services/adminApi";

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortDir, setSortDir] = useState("asc");

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getUsers();
      setUsers(res.data || []);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // 🔍 Filtering + Sorting
  const filteredUsers = useMemo(() => {
    let result = [...users];

    // Filter by name/email/address
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.address?.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      const valA = a[sortField] || "";
      const valB = b[sortField] || "";
      if (typeof valA === "string")
        return sortDir === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      return sortDir === "asc" ? valA - valB : valB - valA;
    });

    return result;
  }, [users, search, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return "↕️";
    return sortDir === "asc" ? "⬆️" : "⬇️";
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>👥 Registered Customers</h3>

      {/* Search Bar */}
      <div
        style={{
          marginBottom: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          placeholder="🔍 Search by name, email or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "300px",
            padding: "6px 10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={loadUsers}
          style={{
            backgroundColor: "#1976d2",
            color: "white",
            border: "none",
            padding: "6px 12px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading customers...</p>
      ) : filteredUsers.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table
            border="1"
            cellPadding="8"
            style={{
              borderCollapse: "collapse",
              width: "100%",
              minWidth: "700px",
              textAlign: "left",
              fontSize: "14px",
            }}
          >
            <thead style={{ background: "#f3f4f6" }}>
              <tr>
                <th
                  onClick={() => toggleSort("id")}
                  style={{ cursor: "pointer" }}
                >
                  ID {getSortIcon("id")}
                </th>
                <th
                  onClick={() => toggleSort("name")}
                  style={{ cursor: "pointer" }}
                >
                  Name {getSortIcon("name")}
                </th>
                <th
                  onClick={() => toggleSort("email")}
                  style={{ cursor: "pointer" }}
                >
                  Email {getSortIcon("email")}
                </th>
                <th>Address</th>
                <th
                  onClick={() => toggleSort("role")}
                  style={{ cursor: "pointer" }}
                >
                  Role {getSortIcon("role")}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr
                  key={u.id}
                  style={{
                    backgroundColor: "#fff",
                    borderBottom: "1px solid #eee",
                  }}
                >
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td style={{ whiteSpace: "nowrap", maxWidth: "300px" }}>
                    {u.address || "—"}
                  </td>
                  <td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p
        style={{
          marginTop: "10px",
          fontSize: "13px",
          color: "#777",
        }}
      >
        Showing {filteredUsers.length} of {users.length} total users.
      </p>
    </div>
  );
}
