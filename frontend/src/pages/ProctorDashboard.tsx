// frontend/src/pages/ProctorDashboard.tsx
import React, { useEffect, useState } from "react";
import { authFetch } from "../lib/auth";
import dayjs from "dayjs";

type Leave = {
  id: number;
  student_id: number;
  student_name: string;
  student_roll?: string;
  start_date: string;
  end_date: string;
  reason?: string;
  status: string;
  created_at: string;
};

export default function ProctorDashboard() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Leave | null>(null);
  const [remark, setRemark] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await authFetch("http://localhost:4000/api/proctor/leaves");
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setLeaves(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load leaves");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAction(id: number, act: "approve" | "reject") {
    setActionLoading(true);
    setError(null);
    try {
      const res = await authFetch(`http://localhost:4000/api/proctor/leaves/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: act, remark }),
      });
      if (!res.ok) {
        const e = await res.json();
        setError(e?.error || "Action failed");
      } else {
        await load();
        setSelected(null);
        setRemark("");
      }
    } catch (err) {
      console.error(err);
      setError("Network error");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="min-h-screen p-8 bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold mb-6">Proctor Dashboard — Pending Leaves</h2>

        {error && <div className="text-red-600 mb-4">{error}</div>}
        {loading && <div>Loading...</div>}

        <div className="space-y-4">
          {leaves.length === 0 && <div className="p-4 bg-white rounded shadow">No pending leaves.</div>}
          {leaves.map(l => (
            <div key={l.id} className="p-4 bg-white rounded shadow flex justify-between items-start">
              <div>
                <div className="font-semibold">{l.student_name} {l.student_roll ? `(${l.student_roll})` : ""}</div>
                <div className="text-sm text-gray-600">
                  {dayjs(l.start_date).format("DD MMM YYYY")} → {dayjs(l.end_date).format("DD MMM YYYY")}
                </div>
                <div className="mt-2 text-sm">{l.reason}</div>
                <div className="mt-2 text-xs text-gray-500">Applied: {dayjs(l.created_at).format("DD MMM YYYY")}</div>
              </div>

              <div className="ml-4 flex flex-col gap-2">
                <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => { setSelected(l); setRemark(""); }}>
                  Decide
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Decision modal-like area */}
        {selected && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-lg bg-white rounded p-6">
              <h3 className="text-lg font-semibold mb-2">Decide leave for {selected.student_name}</h3>
              <p className="text-sm mb-3">{selected.reason}</p>

              <label className="block text-sm mb-1">Remark (optional)</label>
              <textarea value={remark} onChange={e => setRemark(e.target.value)} className="w-full p-2 border rounded mb-4" rows={3} />

              <div className="flex gap-3">
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
                  onClick={() => handleAction(selected.id, "approve")}
                  disabled={actionLoading}
                >
                  Approve
                </button>

                <button
                  className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-60"
                  onClick={() => handleAction(selected.id, "reject")}
                  disabled={actionLoading}
                >
                  Reject
                </button>

                <button className="px-3 py-2 bg-gray-200 rounded" onClick={() => setSelected(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
