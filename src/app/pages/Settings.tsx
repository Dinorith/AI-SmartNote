import { useState } from "react";
import { User, Moon, Sun, Download, Mail, Lock, Bell } from "lucide-react";
import { mockNotes } from "../lib/data";

export function Settings() {
  const [darkMode, setDarkMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [name, setName] = useState("John Doe");
  const [email, setEmail] = useState("john.doe@example.com");

  const handleExportAll = () => {
    const dataStr = JSON.stringify(mockNotes, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smart-note-ai-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveProfile = () => {
    alert("Profile updated successfully!");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="font-bold mb-2" style={{ fontSize: "24px" }}>Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      <div className="space-y-6">
        {/* Profile Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-6 h-6" style={{ color: "#1E88E5" }} />
            <h2 className="font-bold" style={{ fontSize: "20px" }}>Profile Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block mb-2 font-medium text-gray-700">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                style={{ fontSize: "16px" }}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium text-gray-700">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                  style={{ fontSize: "16px" }}
                />
              </div>
            </div>

            <button
              onClick={handleSaveProfile}
              className="px-6 py-3 text-white rounded-lg hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#4CAF50" }}
            >
              Save Profile
            </button>
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3 mb-6">
            {darkMode ? (
              <Moon className="w-6 h-6" style={{ color: "#1E88E5" }} />
            ) : (
              <Sun className="w-6 h-6" style={{ color: "#1E88E5" }} />
            )}
            <h2 className="font-bold" style={{ fontSize: "20px" }}>Appearance</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-700">Dark Mode</p>
              <p className="text-sm text-gray-600">Toggle dark/light theme</p>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                darkMode ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  darkMode ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <p className="mt-4 text-sm text-gray-500 p-3 bg-amber-50 rounded-lg border border-amber-200">
            Note: Dark mode is currently in development and will be available soon.
          </p>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-6 h-6" style={{ color: "#1E88E5" }} />
            <h2 className="font-bold" style={{ fontSize: "20px" }}>Notifications</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-700">Email Notifications</p>
              <p className="text-sm text-gray-600">Receive updates and insights via email</p>
            </div>
            <button
              onClick={() => setEmailNotifications(!emailNotifications)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                emailNotifications ? "bg-green-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  emailNotifications ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3 mb-6">
            <Download className="w-6 h-6" style={{ color: "#1E88E5" }} />
            <h2 className="font-bold" style={{ fontSize: "20px" }}>Data Management</h2>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-gray-700">Total Notes</p>
                <span className="text-2xl font-bold" style={{ color: "#1E88E5" }}>
                  {mockNotes.length}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Last note created on {new Date(mockNotes[0].createdDate).toLocaleDateString()}
              </p>
            </div>

            <button
              onClick={handleExportAll}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 text-white rounded-lg hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#4CAF50" }}
            >
              <Download className="w-5 h-5" />
              <span>Export All Notes</span>
            </button>

            <p className="text-sm text-gray-600">
              Export all your notes as a JSON file for backup or migration purposes.
            </p>
          </div>
        </div>

        {/* Account Security */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-6 h-6" style={{ color: "#1E88E5" }} />
            <h2 className="font-bold" style={{ fontSize: "20px" }}>Account Security</h2>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => alert("Password change functionality would be implemented here")}
              className="w-full px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Change Password
            </button>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-700">
                <strong>Privacy Notice:</strong> Smart Note AI is designed for personal use and educational purposes. 
                Please do not store sensitive personal information or confidential data in your notes.
              </p>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-bold mb-4" style={{ fontSize: "20px" }}>About Smart Note AI</h2>
          <div className="space-y-2 text-gray-600" style={{ fontSize: "14px" }}>
            <p>Version 1.0.0</p>
            <p>AI-powered note-taking application with automatic summarization, keyword extraction, and categorization.</p>
            <p className="mt-4 pt-4 border-t border-gray-200">
              © 2024 Smart Note AI. Built with React and TypeScript.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
