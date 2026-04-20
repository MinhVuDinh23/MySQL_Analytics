import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import PageHeader from "../components/PageHeader";
import { getCustomers, getCustomerCountries, getCustomersByCountry, getCustomer } from "../api";
import { Search, X } from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

interface Customer {
  customerNumber: number;
  customerName: string;
  contactFirstName: string;
  contactLastName: string;
  phone: string;
  city: string;
  country: string;
  creditLimit: number;
}

interface CustomerDetail {
  customerNumber: number;
  customerName: string;
  contactFirstName: string;
  contactLastName: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  country: string;
  creditLimit: number;
  totalOrders: number;
  totalRevenue: number;
  totalPaid: number;
  orders: { orderNumber: number; orderDate: string; status: string; orderTotal: number }[];
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [countries, setCountries] = useState<string[]>([]);
  const [byCountry, setByCountry] = useState<{ country: string; count: number }[]>([]);
  const [selected, setSelected] = useState<CustomerDetail | null>(null);

  useEffect(() => {
    getCustomerCountries().then((r) => setCountries(r.data));
    getCustomersByCountry().then((r) => setByCountry(r.data.slice(0, 12)));
  }, []);

  useEffect(() => {
    getCustomers({ search, country, page, page_size: 15 }).then((r) => {
      setCustomers(r.data.items);
      setTotal(r.data.total);
    });
  }, [search, country, page]);

  const openDetail = (id: number) => {
    getCustomer(id).then((r) => setSelected(r.data));
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div className="p-8">
      <PageHeader title="Customers" subtitle={`${total} customers found`} />

      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Customers by Country (Top 12)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={byCountry}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="country" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#8b5cf6" name="Customers" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="w-full border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={country}
            onChange={(e) => { setCountry(e.target.value); setPage(1); }}
          >
            <option value="">All Countries</option>
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="text-left px-3 py-2 rounded-tl-lg">#</th>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Contact</th>
              <th className="text-left px-3 py-2">Phone</th>
              <th className="text-left px-3 py-2">City</th>
              <th className="text-left px-3 py-2">Country</th>
              <th className="text-right px-3 py-2 rounded-tr-lg">Credit Limit</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c, i) => (
              <tr
                key={c.customerNumber}
                className={`cursor-pointer hover:bg-blue-50 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
                onClick={() => openDetail(c.customerNumber)}
              >
                <td className="px-3 py-2 text-gray-400">{c.customerNumber}</td>
                <td className="px-3 py-2 font-medium text-blue-700">{c.customerName}</td>
                <td className="px-3 py-2">{c.contactFirstName} {c.contactLastName}</td>
                <td className="px-3 py-2 text-gray-500">{c.phone}</td>
                <td className="px-3 py-2">{c.city}</td>
                <td className="px-3 py-2">
                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{c.country}</span>
                </td>
                <td className="px-3 py-2 text-right">{fmt(c.creditLimit)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center justify-between mt-4">
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 text-sm border rounded disabled:opacity-40 hover:bg-gray-50"
            >Prev</button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 text-sm border rounded disabled:opacity-40 hover:bg-gray-50"
            >Next</button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="text-xl font-bold">{selected.customerName}</h3>
                <p className="text-sm text-gray-500">{selected.city}, {selected.country}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-xs text-gray-500">Total Revenue</p>
                <p className="font-bold text-blue-700">{fmt(selected.totalRevenue)}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-xs text-gray-500">Total Paid</p>
                <p className="font-bold text-green-700">{fmt(selected.totalPaid)}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-xs text-gray-500">Total Orders</p>
                <p className="font-bold text-purple-700">{selected.totalOrders}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm mb-5">
              <div><span className="text-gray-500">Contact:</span> {selected.contactFirstName} {selected.contactLastName}</div>
              <div><span className="text-gray-500">Phone:</span> {selected.phone}</div>
              <div><span className="text-gray-500">Address:</span> {selected.addressLine1}</div>
              <div><span className="text-gray-500">Credit Limit:</span> {fmt(selected.creditLimit)}</div>
            </div>

            <h4 className="font-semibold mb-2">Order History</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left px-2 py-1.5">Order #</th>
                  <th className="text-left px-2 py-1.5">Date</th>
                  <th className="text-left px-2 py-1.5">Status</th>
                  <th className="text-right px-2 py-1.5">Total</th>
                </tr>
              </thead>
              <tbody>
                {selected.orders.map((o) => (
                  <tr key={o.orderNumber} className="border-t">
                    <td className="px-2 py-1.5">{o.orderNumber}</td>
                    <td className="px-2 py-1.5">{o.orderDate}</td>
                    <td className="px-2 py-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        o.status === "Shipped" ? "bg-green-100 text-green-700" :
                        o.status === "Cancelled" ? "bg-red-100 text-red-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>{o.status}</span>
                    </td>
                    <td className="px-2 py-1.5 text-right font-semibold">{fmt(o.orderTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
