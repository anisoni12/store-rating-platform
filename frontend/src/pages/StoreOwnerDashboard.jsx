import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";

export default function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/store-owner/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"));
  }, []);

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto mt-8 px-4">
        {error && <p className="text-red-600">{error}</p>}
        {data && (
          <>
            <h1 className="text-2xl font-bold mb-1">{data.storeName}</h1>
            <p className="text-gray-600 mb-6">
              Average rating: <span className="font-semibold">{data.averageRating.toFixed(1)} / 5</span>
            </p>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {data.raters.map((r) => (
                    <tr key={r.userId} className="border-b last:border-0">
                      <td className="px-4 py-3">{r.name}</td>
                      <td className="px-4 py-3">{r.email}</td>
                      <td className="px-4 py-3">{r.rating} / 5</td>
                    </tr>
                  ))}
                  {data.raters.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-gray-500">
                        No ratings yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
