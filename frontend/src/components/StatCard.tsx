import React from "react";

type Props = {
  title: string;
  value: number | string;
  color: "blue" | "green" | "red" | "yellow";
};

const colorClasses = {
  blue: "border-blue-500 text-blue-600",
  green: "border-green-500 text-green-600",
  red: "border-red-500 text-red-600",
  yellow: "border-yellow-500 text-yellow-600",
};

export default function StatCard({ title, value, color }: Props) {
  return (
    <div className={`bg-white p-6 rounded-lg shadow-sm border-l-4 ${colorClasses[color]}`}>
      <div className="text-gray-500 text-xs uppercase font-bold tracking-wider">{title}</div>
      <div className="text-3xl font-bold text-gray-800 mt-1">{value}</div>
    </div>
  );
}