import { useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";

export default function UpdatePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await api.put("/auth/password", { oldPassword, newPassword });
      setMessage(res.data.message);
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update password");
    }
  }

  return (
    <div>
      <Navbar />
      <div className="flex justify-center mt-10">
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-96">
          <h1 className="text-xl font-bold mb-6">Update Password</h1>
          {message && <p className="text-green-600 text-sm mb-4">{message}</p>}
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          <input
            type="password"
            placeholder="Current password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-4"
            required
          />
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border rounded px-3 py-2 mb-1"
            required
          />
          <p className="text-xs text-gray-500 mb-4">
            8 to 16 characters, at least one uppercase letter and one special character
          </p>
          <button className="w-full bg-gray-900 text-white py-2 rounded hover:bg-gray-800">
            Update
          </button>
        </form>
      </div>
    </div>
  );
}
