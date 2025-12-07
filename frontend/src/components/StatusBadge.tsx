import React from "react";

export default function StatusBadge({ status }: { status: string }) {
  const styles = {
    approved: "bg-green-100 text-green-800 border-green-200",
    rejected: "bg-red-100 text-red-800 border-red-200",
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  };

  const currentStyle = styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800";

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${currentStyle} uppercase tracking-wide`}>
      {status}
    </span>
  );
}