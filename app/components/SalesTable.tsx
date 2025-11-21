// components/SalesTable.tsx
"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function SalesTable() {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/sales", { cache: "no-store" });
        const data = await res.json();
        setSalesData(data);
      } catch (error) {
        console.error("Fetch error:", error);
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <p className="p-10 text-center text-gray-600 text-xl">Loading data...</p>;
  }

  if (salesData.length === 0) {
    return (
      <div className="text-center text-red-600 text-xl p-10">
        No data – check MySQL connection
      </div>
    );
  }

  // GROUP BY DATE & SUM TOTAL SALES PER DAY
  const chartData = salesData
    .reduce((acc: any[], row: any) => {
      const date = row.sale_date.split("T")[0]; // now 2025-01-01, 2025-01-02, etc.
      const total = Number(row.total);

      const existing = acc.find((item) => item.name === date);
      if (existing) {
        existing.value += total;
      } else {
        acc.push({ name: date, value: total });
      }
      return acc;
    }, [])
    .sort((a, b) => a.name.localeCompare(b.name));

  // TABLE CALCULATIONS
  const totals = {
    qty: salesData.reduce((s, r) => s + Number(r.quantity), 0),
    price: salesData.reduce((s, r) => s + Number(r.price), 0) / salesData.length,
    rating: salesData.reduce((s, r) => s + Number(r.rating), 0) / salesData.length,
    totalSales: salesData.reduce((s, r) => s + Number(r.total), 0),
  };

  const maxQty = Math.max(...salesData.map((r) => Number(r.quantity)));
  const minQty = Math.min(...salesData.map((r) => Number(r.quantity)));

  const freq = salesData.reduce((acc: any, r: any) => {
    acc[r.product] = (acc[r.product] || 0) + 1;
    return acc;
  }, {});
  const mostFrequentProduct = Object.keys(freq).reduce((a, b) =>
    freq[a] > freq[b] ? a : b
  );

  return (
    <div className="max-w-7xl mx-auto p-8 font-sans space-y-14">
      <h1 className="text-4xl font-bold text-center text-gray-800">
       Sales Report - Live from MySQL
      </h1>

      {/* CHART */}
      <div className="bg-white p-8 rounded-xl shadow-lg border">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Total Sales Trend
        </h2>
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 50, left: 70, bottom: 80 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#f0f0f0" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={90}
                tick={{ fontSize: 13, fill: "#444" }}
                interval={0}
              />
              <YAxis
                tickFormatter={(v) => `₱${(v / 1000000).toFixed(1)}M`}
                tick={{ fontSize: 13, fill: "#444" }}
              />
              <Tooltip
                formatter={(value: any) =>
                  `₱${Number(value).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                }
                contentStyle={{ backgroundColor: "white", border: "1px solid #ccc", borderRadius: "8px" }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#2563eb"
                strokeWidth={4}
                dot={{ fill: "#2563eb", r: 6 }}
                activeDot={{ r: 9 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
        <table className="w-full border border-gray-400 border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100 border-b-2 border-gray-400">
              <th className="px-4 py-2 text-left border-r border-gray-400">Date</th>
              <th className="px-4 py-2 text-left border-r border-gray-400">Product</th>
              <th className="px-4 py-2 text-center border-r border-gray-400">Quantity Sold</th>
              <th className="px-4 py-2 text-right border-r border-gray-400">Selling Price PHP</th>
              <th className="px-4 py-2 text-center border-r border-gray-400">Customer Rating</th>
              <th className="px-4 py-2 text-right">Total Sales</th>
            </tr>
          </thead>
          <tbody>
            {salesData.map((row: any, i: number) => (
              <tr key={i} className="border-b border-gray-300 hover:bg-gray-50">
                <td className="px-4 py-2 border-r border-gray-300">
                  {row.sale_date.split("T")[0]}
                </td>
                {/* ← FIXED LINE — this was the error! */}
                <td className="px-4 py-2 border-r border-gray-300">{row.product}</td>
                <td className="px-4 py-2 text-center border-r border-gray-300">{row.quantity}</td>
                <td className="px-4 py-2 text-right border-r border-gray-300 font-mono">
                  ₱{Number(row.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-2 text-center border-r border-gray-300">
                  {Number(row.rating).toFixed(1)}
                </td>
                <td className="px-4 py-2 text-right font-mono font-medium text-blue-700">
                  ₱{Number(row.total).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}

            {/* TOTAL ROWS */}
            <tr className="bg-gray-200 font-bold border-t-2 border-gray-500">
              <td colSpan={2} className="px-4 py-3 border-r border-gray-500">TOTAL UNITS SOLD</td>
              <td className="px-4 py-3 text-center border-r border-gray-500">{totals.qty}</td>
              <td className="px-4 py-3 text-right border-r border-gray-500">AVERAGE PRICE</td>
              <td className="px-4 py-3 text-center border-r border-gray-500">AVERAGE RATING</td>
              <td className="px-4 py-3 text-right">TOTAL REVENUE</td>
            </tr>
            <tr className="bg-gray-100 font-bold">
              <td colSpan={2}></td>
              <td className="px-4 py-2 text-center border-r border-gray-400">{totals.qty}</td>
              <td className="px-4 py-2 text-right border-r border-gray-400 font-mono">
                ₱{totals.price.toFixed(2)}
              </td>
              <td className="px-4 py-2 text-center border-r border-gray-400">
                {totals.rating.toFixed(2)}
              </td>
              <td className="px-4 py-2 text-right font-mono text-blue-700">
                ₱{totals.totalSales.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </td>
            </tr>

            <tr className="bg-white border-t border-gray-400">
              <td colSpan={2} className="px-4 py-2 font-medium border-r border-gray-400">MAX QUANTITY</td>
              <td className="px-4 py-2 text-center">{maxQty}</td>
            </tr>
            <tr className="bg-white">
              <td colSpan={2} className="px-4 py-2 font-medium border-r border-gray-400">MIN QUANTITY</td>
              <td className="px-4 py-2 text-center">{minQty}</td>
            </tr>
            <tr className="bg-white border-b border-gray-400">
              <td colSpan={2} className="px-4 py-2 font-medium border-r border-gray-400">
                FREQUENCY ({mostFrequentProduct})
              </td>
              <td className="px-4 py-2 text-center">{freq[mostFrequentProduct]}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}