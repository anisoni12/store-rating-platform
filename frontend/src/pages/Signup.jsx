import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/auth/signup", form);
      login(res.data.token, res.data.user);
      navigate("/stores");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6">Sign Up</h1>
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <input
          name="name"
          placeholder="Full name (20 to 60 characters)"
          value={form.name}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2 mb-1"
          required
        />
        <p className="text-xs text-gray-500 mb-3">{form.name.length}/60 characters, minimum 20</p>

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2 mb-4"
          required
        />

        <textarea
          name="address"
          placeholder="Address (max 400 characters)"
          value={form.address}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2 mb-4"
          rows={3}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2 mb-1"
          required
        />
        <p className="text-xs text-gray-500 mb-4">
          8 to 16 characters, at least one uppercase letter and one special character
        </p>

        <button
          disabled={submitting}
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? "Creating account..." : "Sign Up"}
        </button>
        <p className="text-sm mt-4 text-center">
          Already have an account? <Link to="/login" className="text-blue-600">Log in</Link>
        </p>
      </form>
    </div>
  );
}
