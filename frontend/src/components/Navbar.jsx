import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-gray-900 text-white px-6 py-3 flex justify-between items-center">
      <div className="font-semibold">Store Ratings</div>
      <div className="flex items-center gap-4 text-sm">
        <span className="text-gray-300">
          {user?.name} ({user?.role})
        </span>
        <Link to="/update-password" className="hover:underline">
          Update Password
        </Link>
        <button onClick={logout} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded">
          Logout
        </button>
      </div>
    </nav>
  );
}
