import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import SortableHeader from "../components/SortableHeader";

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then((res) => setStats(res.data));
  }, []);

  return (
    <div>
      <Navbar />
      <div className="max-w-6xl mx-auto mt-8 px-4">
        <div className="flex gap-4 border-b mb-6">
          {["overview", "users", "stores"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-2 px-1 capitalize ${
                tab === t ? "border-b-2 border-gray-900 font-semibold" : "text-gray-500"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "overview" && stats && (
          <div className="grid grid-cols-3 gap-4">
            <StatCard label="Total Users" value={stats.totalUsers} />
            <StatCard label="Total Stores" value={stats.totalStores} />
            <StatCard label="Total Ratings" value={stats.totalRatings} />
          </div>
        )}

        {tab === "users" && <UsersTab />}
        {tab === "stores" && <StoresTab />}
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const res = await api.get("/admin/users", { params: { ...filters, sortBy, order } });
    setUsers(res.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  function handleSort(field) {
    if (sortBy === field) setOrder(order === "asc" ? "desc" : "asc");
    else {
      setSortBy(field);
      setOrder("asc");
    }
  }

  return (
    <div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          placeholder="Name"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <input
          placeholder="Email"
          value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <input
          placeholder="Address"
          value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="border rounded px-3 py-2"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
        <button onClick={load} className="bg-indigo-600 text-white px-4 py-2 rounded">
          Filter
        </button>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded ml-auto"
        >
          + Add User
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <SortableHeader label="Name" field="name" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableHeader label="Email" field="email" sortBy={sortBy} order={order} onSort={handleSort} />
              <th className="px-4 py-2 text-left">Address</th>
              <SortableHeader label="Role" field="role" sortBy={sortBy} order={order} onSort={handleSort} />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b last:border-0">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.address}</td>
                <td className="px-4 py-3">{u.role}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <AddUserModal
          onClose={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function AddUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "", role: "USER" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/admin/users", form);
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create user");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-96">
        <h2 className="text-lg font-bold mb-4">Add User</h2>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <input
          placeholder="Name (20 to 60 characters)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <textarea
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-4"
        >
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 border rounded py-2">
            Cancel
          </button>
          <button disabled={submitting} className="flex-1 bg-indigo-600 text-white rounded py-2 disabled:opacity-50">{submitting ? "Creating..." : "Create"}</button>
        </div>
      </form>
    </div>
  );
}

function StoresTab() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const res = await api.get("/admin/stores", { params: { ...filters, sortBy, order } });
    setStores(res.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  function handleSort(field) {
    if (sortBy === field) setOrder(order === "asc" ? "desc" : "asc");
    else {
      setSortBy(field);
      setOrder("asc");
    }
  }

  return (
    <div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          placeholder="Name"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <input
          placeholder="Email"
          value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <input
          placeholder="Address"
          value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          className="border rounded px-3 py-2"
        />
        <button onClick={load} className="bg-indigo-600 text-white px-4 py-2 rounded">
          Filter
        </button>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded ml-auto"
        >
          + Add Store
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <SortableHeader label="Name" field="name" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableHeader label="Email" field="email" sortBy={sortBy} order={order} onSort={handleSort} />
              <th className="px-4 py-2 text-left">Address</th>
              <SortableHeader label="Rating" field="rating" sortBy={sortBy} order={order} onSort={handleSort} />
            </tr>
          </thead>
          <tbody>
            {stores.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3">{s.address}</td>
                <td className="px-4 py-3">{s.rating.toFixed(1)} / 5</td>
              </tr>
            ))}
            {stores.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                  No stores found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <AddStoreModal
          onClose={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function AddStoreModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/admin/users", { params: { role: "STORE_OWNER" } }).then((res) => setOwners(res.data));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/admin/stores", {
        ...form,
        ownerId: form.ownerId ? Number(form.ownerId) : null,
      });
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create store");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-96">
        <h2 className="text-lg font-bold mb-4">Add Store</h2>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <input
          placeholder="Store name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <input
          type="email"
          placeholder="Store email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <textarea
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />
        <select
          value={form.ownerId}
          onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
          className="w-full border rounded px-3 py-2 mb-4"
        >
          <option value="">No owner yet</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} ({o.email})
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 border rounded py-2">
            Cancel
          </button>
          <button disabled={submitting} className="flex-1 bg-indigo-600 text-white rounded py-2 disabled:opacity-50">{submitting ? "Creating..." : "Create"}</button>
        </div>
      </form>
    </div>
  );
}
