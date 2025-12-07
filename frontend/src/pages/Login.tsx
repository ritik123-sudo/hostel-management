import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

type Role = "student" | "proctor" | "warden";

export default function LoginPage() {
  const [role, setRole] = useState<Role>("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identifier, password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      sessionStorage.setItem("accessToken", data.accessToken);

      if (data.user.role === "student") navigate("/student/dashboard");
      else if (data.user.role === "proctor") navigate("/proctor/dashboard");
      else navigate("/warden/dashboard");
    } catch {
      setError("Network error");
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-900 via-gray-900 to-black flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl shadow-2xl border border-white/20 rounded-2xl p-8">

        <h1 className="text-3xl font-bold text-center text-white mb-6">
          Hostel Management
          <div className="text-lg font-normal mt-1 text-gray-300">Sign in to continue</div>
        </h1>

        {/* Role Tabs */}
        <div className="flex mb-6 bg-black/20 rounded-lg p-1">
          {["student", "proctor", "warden"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r as Role)}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition ${
                role === r
                  ? "bg-blue-500 text-white"
                  : "text-gray-300 hover:bg-white/10"
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-200">Email or Roll No</label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="student@example.com"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-200">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium shadow hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : `Sign in as ${role}`}
          </button>
        </form>

        <p className="text-gray-300 text-xs text-center mt-4">
          Forgot password? <a className="text-blue-400">Reset</a>
        </p>
      </div>
    </div>
  );
}
