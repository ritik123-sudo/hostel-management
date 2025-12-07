// frontend/src/pages/StudentDashboard.tsx
import React, { useEffect, useState } from "react";
import { authFetch, getAccessToken } from "../lib/auth";
import dayjs from "dayjs";

type Leave = {
  id: number;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  created_at: string;
  proctor_name?: string;
  proctor_remark?: string;
};

export default function StudentDashboard() {
  const [me, setMe] = useState<any>(null);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMe() {
    try {
      const res = await authFetch("http://localhost:4000/api/me");
      if (!res.ok) throw new Error("Not authorized");
      const data = await res.json();
      setMe(data);
    } catch (err) {
      console.error(err);
      setMe(null);
    }
  }

  async function loadLeaves() {
    try {
      const res = await authFetch("http://localhost:4000/api/leaves");
      if (!res.ok) throw new Error("Failed to fetch leaves");
      const data = await res.json();
      setLeaves(data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadMe();
    loadLeaves();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!startDate || !endDate) {
      setError("Please select start and end date");
      return;
    }
    setLoading(true);
    try {
      const res = await authFetch("http://localhost:4000/api/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start_date: startDate, end_date: endDate, reason }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err?.error || "Failed to apply");
      } else {
        await loadLeaves();
        setStartDate("");
        setEndDate("");
        setReason("");
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold mb-4">Student Dashboard</h2>

        {me && (
          <div className="mb-6">
            <div><strong>{me.name}</strong> ({me.roll_no || me.email})</div>
            <div>Proctor: {me.proctor ? `${me.proctor.name} (${me.proctor.email})` : "Not assigned"}</div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded shadow">
            <h3 className="mb-2 font-medium">Apply for Leave</h3>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="block text-sm">Start</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm">End</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm">Reason</label>
                <textarea value={reason} onChange={e => setReason(e.target.value)} className="w-full p-2 border rounded" rows={4} />
              </div>

              {error && (<div className="text-red-600 text-sm">{error}</div>)}

              <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
                {loading ? "Applying..." : "Apply"}
              </button>
            </form>
          </div>

          <div className="bg-white p-4 rounded shadow">
            <h3 className="mb-2 font-medium">Leave History</h3>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-gray-600">
                <tr>
                  <th>Dates</th>
                  <th>Status</th>
                  <th>Proctor</th>
                  <th>Remark</th>
                  <th>Applied</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 && <tr><td colSpan={5} className="py-3">No leaves yet.</td></tr>}
                {leaves.map(l => (
                  <tr key={l.id} className="border-t">
                    <td>{dayjs(l.start_date).format("DD MMM YYYY")} — {dayjs(l.end_date).format("DD MMM YYYY")}</td>
                    <td>
                      <span className={`px-2 py-1 rounded text-xs ${l.status === "approved" ? "bg-green-100 text-green-700" : l.status === "rejected" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {l.status}
                      </span>
                    </td>
                    <td>{l.proctor_name || "—"}</td>
                    <td>{(l as any).proctor_remark || "—"}</td>
                    <td>{dayjs(l.created_at).format("DD MMM YYYY")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}