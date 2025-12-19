import { Link, Outlet, useLocation } from "react-router";
import {
  Home,
  Plus,
  Search as SearchIcon,
  Settings as SettingsIcon,
} from "lucide-react";

export function Layout() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "#F9F9F9" }}
    >
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#1E88E5" }}
              >
                <span className="text-white font-bold">SN</span>
              </div>
              <h1
                className="font-bold"
                style={{ fontSize: "20px" }}
              >
                Smart Note AI
              </h1>
            </Link>

            <nav className="flex items-center gap-2">
              <Link
                to="/"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isActive("/") && location.pathname === "/"
                    ? "text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
                style={
                  isActive("/") && location.pathname === "/"
                    ? { backgroundColor: "#1E88E5" }
                    : {}
                }
              >
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>

              <Link
                to="/search"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isActive("/search")
                    ? "text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
                style={
                  isActive("/search")
                    ? { backgroundColor: "#1E88E5" }
                    : {}
                }
              >
                <SearchIcon className="w-5 h-5" />
                <span>Search</span>
              </Link>

              <Link
                to="/settings"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isActive("/settings")
                    ? "text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
                style={
                  isActive("/settings")
                    ? { backgroundColor: "#1E88E5" }
                    : {}
                }
              >
                <SettingsIcon className="w-5 h-5" />
                <span>Settings</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Floating Add Button */}
      {!location.pathname.includes("/add-note") && (
        <Link
          to="/add-note"
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white hover:shadow-xl transition-shadow"
          style={{ backgroundColor: "#4CAF50" }}
        >
          <Plus className="w-6 h-6" />
        </Link>
      )}
    </div>
  );
}