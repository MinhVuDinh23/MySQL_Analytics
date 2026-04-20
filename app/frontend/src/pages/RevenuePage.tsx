import { useEffect, useState } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import {
  getRevenueSummary, getRevenueByYear, getRevenueByCountry,
  getTopProducts, getRevenueByProductLine,
} from "../api";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function RevenuePage() {
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [byYear, setByYear] = useState<{ year: number; revenue: number; orders: number }[]>([]);
  const [byCountry, setByCountry] = useState<{ country: string; revenue: number }[]>([]);
  const [topProducts, setTopProducts] = useState<{ productName: string; revenue: number; units: number; productLine: string }[]>([]);
  const [byLine, setByLine] = useState<{ productLine: string; revenue: number; units: number }[]>([]);

  useEffect(() => {
    getRevenueSummary().then((r) => setSummary(r.data));
    getRevenueByYear().then((r) => setByYear(r.data));
    getRevenueByCountry().then((r) => setByCountry(r.data.slice(0, 12)));
    getTopProducts(12).then((r) => setTopProducts(r.data));
    getRevenueByProductLine().then((r) => setByLine(r.data));
  }, []);

  return (
    <div className="p-8">
      <PageHeader title="Revenue Analysis" subtitle="Detailed breakdown of revenue by product, country and time" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Revenue" value={fmt(summary.totalRevenue ?? 0)} color="blue" />
        <StatCard label="Total Payments" value={fmt(summary.totalPayments ?? 0)} color="green" />
        <StatCard label="Total Orders" value={(summary.totalOrders ?? 0).toLocaleString()} color="purple" />
        <StatCard label="Avg Order Value" value={fmt(summary.avgOrderValue ?? 0)} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Revenue by Year</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byYear}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => fmt(v)} />
              <Legend />
              <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Revenue by Product Line</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byLine}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="productLine" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number, name) => name === "revenue" ? fmt(v) : v} />
              <Legend />
              <Bar dataKey="revenue" fill="#8b5cf6" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="units" fill="#10b981" name="Units" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Revenue by Country (Top 12)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byCountry} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="country" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={(v: number) => fmt(v)} />
              <Bar dataKey="revenue" fill="#f59e0b" name="Revenue" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5 overflow-auto">
          <h3 className="font-semibold text-gray-700 mb-4">Top 12 Products by Revenue</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="text-left px-3 py-2 rounded-tl-lg">#</th>
                <th className="text-left px-3 py-2">Product</th>
                <th className="text-left px-3 py-2">Line</th>
                <th className="text-right px-3 py-2">Revenue</th>
                <th className="text-right px-3 py-2 rounded-tr-lg">Units</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={p.productName} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-3 py-2 text-gray-400">{i + 1}</td>
                  <td className="px-3 py-2 font-medium">{p.productName}</td>
                  <td className="px-3 py-2 text-gray-500 text-xs">{p.productLine}</td>
                  <td className="px-3 py-2 text-right text-green-700 font-semibold">{fmt(p.revenue)}</td>
                  <td className="px-3 py-2 text-right">{p.units.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
