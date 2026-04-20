import { useEffect, useState } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import PageHeader from "../components/PageHeader";
import { getOrders, getOrderStatuses, getMonthlyTrend, getOrder } from "../api";
import { X } from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

interface OrderRow {
  orderNumber: number;
  orderDate: string;
  shippedDate: string | null;
  status: string;
  customerName: string;
  total: number;
}

interface OrderDetail {
  orderNumber: number;
  orderDate: string;
  shippedDate: string | null;
  status: string;
  comments: string;
  customerNumber: number;
  orderTotal: number;
  items: { productCode: string; productName: string; quantityOrdered: number; priceEach: number; lineTotal: number }[];
}

const statusColor: Record<string, string> = {
  Shipped: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
  "On Hold": "bg-yellow-100 text-yellow-700",
  Resolved: "bg-blue-100 text-blue-700",
  Processing: "bg-purple-100 text-purple-700",
  Disputed: "bg-orange-100 text-orange-700",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [statuses, setStatuses] = useState<string[]>([]);
  const [trend, setTrend] = useState<{ period: string; orders: number; revenue: number }[]>([]);
  const [selected, setSelected] = useState<OrderDetail | null>(null);

  useEffect(() => {
    getOrderStatuses().then((r) => setStatuses(r.data));
    getMonthlyTrend().then((r) => setTrend(r.data));
  }, []);

  useEffect(() => {
    getOrders({ status: status || undefined, page, page_size: 15 }).then((r) => {
      setOrders(r.data.items);
      setTotal(r.data.total);
    });
  }, [status, page]);

  const openDetail = (id: number) => {
    getOrder(id).then((r) => setSelected(r.data));
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div className="p-8">
      <PageHeader title="Orders" subtitle="Order history, trends and details" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Monthly Order Volume</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 10 }} interval={2} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 10 }} interval={2} />
              <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => fmt(v)} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex gap-3 mb-4">
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <span className="text-sm text-gray-500 self-center">{total} orders</span>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="text-left px-3 py-2 rounded-tl-lg">Order #</th>
              <th className="text-left px-3 py-2">Date</th>
              <th className="text-left px-3 py-2">Shipped</th>
              <th className="text-left px-3 py-2">Customer</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="text-right px-3 py-2 rounded-tr-lg">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <tr
                key={o.orderNumber}
                className={`cursor-pointer hover:bg-blue-50 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
                onClick={() => openDetail(o.orderNumber)}
              >
                <td className="px-3 py-2 font-mono text-blue-700">#{o.orderNumber}</td>
                <td className="px-3 py-2">{o.orderDate}</td>
                <td className="px-3 py-2 text-gray-500">{o.shippedDate ?? "—"}</td>
                <td className="px-3 py-2 font-medium">{o.customerName}</td>
                <td className="px-3 py-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[o.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-3 py-2 text-right font-semibold text-green-700">{fmt(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center justify-between mt-4">
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}
              className="px-3 py-1 text-sm border rounded disabled:opacity-40 hover:bg-gray-50">Prev</button>
            <button disabled={page === totalPages} onClick={() => setPage(page + 1)}
              className="px-3 py-1 text-sm border rounded disabled:opacity-40 hover:bg-gray-50">Next</button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="text-xl font-bold">Order #{selected.orderNumber}</h3>
                <p className="text-sm text-gray-500">{selected.orderDate} · Customer #{selected.customerNumber}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>

            <div className="flex gap-3 mb-5">
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${statusColor[selected.status] ?? "bg-gray-100 text-gray-600"}`}>
                {selected.status}
              </span>
              <span className="text-sm text-gray-500">Shipped: {selected.shippedDate ?? "Not shipped"}</span>
            </div>

            {selected.comments && (
              <p className="text-sm bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-gray-600">{selected.comments}</p>
            )}

            <h4 className="font-semibold mb-2">Order Items</h4>
            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left px-2 py-1.5">Product</th>
                  <th className="text-right px-2 py-1.5">Qty</th>
                  <th className="text-right px-2 py-1.5">Unit Price</th>
                  <th className="text-right px-2 py-1.5">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {selected.items.map((item) => (
                  <tr key={item.productCode} className="border-t">
                    <td className="px-2 py-1.5">{item.productName}</td>
                    <td className="px-2 py-1.5 text-right">{item.quantityOrdered}</td>
                    <td className="px-2 py-1.5 text-right">{fmt(item.priceEach)}</td>
                    <td className="px-2 py-1.5 text-right font-semibold">{fmt(item.lineTotal)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-gray-300 font-bold">
                  <td colSpan={3} className="px-2 py-2 text-right">Order Total:</td>
                  <td className="px-2 py-2 text-right text-green-700">{fmt(selected.orderTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
