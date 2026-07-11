import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";
import StarRating from "../components/StarRating";
import SortableHeader from "../components/SortableHeader";

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");

  async function loadStores() {
    const res = await api.get("/user/stores", { params: { name, address, sortBy, order } });
    setStores(res.data);
  }

  useEffect(() => {
    loadStores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  function handleSort(field) {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  }

  async function handleRate(storeId, value) {
    await api.post("/user/ratings", { storeId, value });
    loadStores();
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto mt-8 px-4">
        <h1 className="text-2xl font-bold mb-4">Browse Stores</h1>

        <div className="flex gap-3 mb-4">
          <input
            placeholder="Search by name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
          />
          <input
            placeholder="Search by address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
          />
          <button onClick={loadStores} className="bg-gray-900 text-white px-4 py-2 rounded">
            Search
          </button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <SortableHeader label="Name" field="name" sortBy={sortBy} order={order} onSort={handleSort} />
                <th className="px-4 py-2 text-left">Address</th>
                <SortableHeader label="Overall Rating" field="overallRating" sortBy={sortBy} order={order} onSort={handleSort} />
                <th className="px-4 py-2 text-left">Your Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((s) => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="px-4 py-3">{s.name}</td>
                  <td className="px-4 py-3">{s.address}</td>
                  <td className="px-4 py-3">{s.overallRating.toFixed(1)} / 5</td>
                  <td className="px-4 py-3">
                    <StarRating value={s.userRating || 0} onChange={(val) => handleRate(s.id, val)} />
                  </td>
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
      </div>
    </div>
  );
}
