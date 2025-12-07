import React, { useEffect, useState } from "react";
import { authFetch } from "../lib/auth";
import dayjs from "dayjs";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

export default function WardenDashboard() {
  const [activeTab, setActiveTab] = useState<"leaves" | "blacklist">("leaves");
  const [leaves, setLeaves] = useState<any[]>([]);
  const [blacklist, setBlacklist] = useState<any[]>([]);
  
  // Blacklist Form State
  const [blForm, setBlForm] = useState({ roll_no: "", reason: "", start_date: "", end_date: "" });

  const loadData = async () => {
    const resLeaves = await authFetch("http://localhost:4000/api/warden/leaves");
    if (resLeaves.ok) setLeaves(await resLeaves.json());

    const resBlacklist = await authFetch("http://localhost:4000/api/warden/blacklist");
    if (resBlacklist.ok) setBlacklist(await resBlacklist.json());
  };

  useEffect(() => { loadData(); }, []);

  const handleOverride = async (id: number, status: string) => {
    if (!confirm(`Override decision to ${status}?`)) return;
    await authFetch(`http://localhost:4000/api/warden/leaves/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, remark: "Warden Override" }),
    });
    loadData();
  };

  const handleBlacklistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await authFetch("http://localhost:4000/api/warden/blacklist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blForm),
    });
    setBlForm({ roll_no: "", reason: "", start_date: "", end_date: "" });
    loadData();
  };

  const deleteBlacklist = async (id: number) => {
    if(!confirm("Remove student from blacklist?")) return;
    await authFetch(`http://localhost:4000/api/warden/blacklist/${id}`, { method: "DELETE" });
    loadData();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Warden Dashboard</h1>
            <p className="text-slate-500">Manage leaves and student discipline</p>
          </div>
          <div className="space-x-1 bg-white p-1 rounded-lg shadow-sm border">
            <button onClick={() => setActiveTab("leaves")} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'leaves' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}>Leave Requests</button>
            <button onClick={() => setActiveTab("blacklist")} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'blacklist' ? 'bg-red-50 text-red-600' : 'text-slate-600 hover:bg-slate-50'}`}>Blacklist</button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Pending Requests" value={leaves.filter(l => l.status === 'pending').length} color="yellow" />
          <StatCard title="Approved Today" value={leaves.filter(l => l.status === 'approved' && dayjs(l.start_date).isSame(dayjs(), 'day')).length} color="green" />
          <StatCard title="Total Leaves" value={leaves.length} color="blue" />
          <StatCard title="Blacklisted Students" value={blacklist.length} color="red" />
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          
          {/* TAB 1: LEAVES TABLE */}
          {activeTab === "leaves" && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Dates</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaves.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-medium text-slate-900">
                        {l.student_name} <span className="text-slate-400 font-normal">({l.roll_no})</span>
                      </td>
                      <td className="p-4 text-slate-600">{dayjs(l.start_date).format("MMM D")} - {dayjs(l.end_date).format("MMM D")}</td>
                      <td className="p-4 text-slate-600 max-w-xs truncate">{l.reason}</td>
                      <td className="p-4"><StatusBadge status={l.status} /></td>
                      <td className="p-4 text-right space-x-2">
                        <button onClick={() => handleOverride(l.id, "approved")} className="text-xs font-medium text-green-600 hover:bg-green-50 px-2 py-1 rounded border border-green-200">Approve</button>
                        <button onClick={() => handleOverride(l.id, "rejected")} className="text-xs font-medium text-red-600 hover:bg-red-50 px-2 py-1 rounded border border-red-200">Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: BLACKLIST MANAGEMENT */}
          {activeTab === "blacklist" && (
            <div className="p-6">
              {/* Add New Form */}
              <div className="bg-red-50 p-4 rounded-lg border border-red-100 mb-6">
                <h3 className="text-red-800 font-semibold mb-3">Add Student to Blacklist</h3>
                <form onSubmit={handleBlacklistSubmit} className="flex flex-wrap gap-4 items-end">
                  <div className="flex-1 min-w-[150px]">
                    <label className="block text-xs font-medium text-red-700 mb-1">Roll Number</label>
                    <input type="text" value={blForm.roll_no} onChange={e => setBlForm({...blForm, roll_no: e.target.value})} className="w-full p-2 text-sm border-red-200 rounded focus:ring-red-500 focus:border-red-500" placeholder="e.g. CS101" required />
                  </div>
                  <div className="flex-2 min-w-[200px]">
                    <label className="block text-xs font-medium text-red-700 mb-1">Reason</label>
                    <input type="text" value={blForm.reason} onChange={e => setBlForm({...blForm, reason: e.target.value})} className="w-full p-2 text-sm border-red-200 rounded" placeholder="Disciplinary action..." required />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-red-700 mb-1">Start Date</label>
                    <input type="date" value={blForm.start_date} onChange={e => setBlForm({...blForm, start_date: e.target.value})} className="w-full p-2 text-sm border-red-200 rounded" required />
                  </div>
                  <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-700">Blacklist</button>
                </form>
              </div>

              {/* Blacklist Table */}
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Since</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {blacklist.map((b) => (
                    <tr key={b.id}>
                      <td className="p-4 font-medium text-slate-900">{b.name} ({b.roll_no})</td>
                      <td className="p-4 text-slate-600">{b.reason}</td>
                      <td className="p-4 text-slate-600">{dayjs(b.start_date).format("DD MMM YYYY")}</td>
                      <td className="p-4 text-right">
                        <button onClick={() => deleteBlacklist(b.id)} className="text-red-600 hover:underline">Remove</button>
                      </td>
                    </tr>
                  ))}
                  {blacklist.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-slate-400">No students currently blacklisted.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}