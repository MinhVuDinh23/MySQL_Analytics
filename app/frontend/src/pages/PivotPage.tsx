import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { getRevenuePivot, getOrdersPivot } from "../api";

type DataRow = Record<string, string | number>;

type PivotConfig = {
  rows: string[];
  cols: string[];
  value: string;
  aggregator: "sum" | "count" | "avg";
};

function buildPivot(data: DataRow[], config: PivotConfig) {
  const { rows, cols, value, aggregator } = config;

  const rowKeys = [...new Set(data.map((d) => rows.map((r) => String(d[r])).join(" | ")))].sort();
  const colKeys = [...new Set(data.map((d) => cols.map((c) => String(d[c])).join(" | ")))].sort();

  const cellMap: Record<string, number[]> = {};
  data.forEach((d) => {
    const rk = rows.map((r) => String(d[r])).join(" | ");
    const ck = cols.map((c) => String(d[c])).join(" | ");
    const key = `${rk}|||${ck}`;
    if (!cellMap[key]) cellMap[key] = [];
    cellMap[key].push(Number(d[value]) || 0);
  });

  const aggregate = (vals: number[]) => {
    if (!vals || vals.length === 0) return null;
    if (aggregator === "sum") return vals.reduce((a, b) => a + b, 0);
    if (aggregator === "count") return vals.length;
    if (aggregator === "avg") return vals.reduce((a, b) => a + b, 0) / vals.length;
    return null;
  };

  return { rowKeys, colKeys, cellMap, aggregate };
}

const fmt = (n: number, isRevenue: boolean) =>
  isRevenue
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
    : n.toLocaleString();

export default function PivotPage() {
  const [revenuePivotData, setRevenuePivotData] = useState<DataRow[]>([]);
  const [ordersPivotData, setOrdersPivotData] = useState<DataRow[]>([]);
  const [activeTab, setActiveTab] = useState<"revenue" | "orders">("revenue");

  const [revConfig, setRevConfig] = useState<PivotConfig>({
    rows: ["year"],
    cols: ["productLine"],
    value: "revenue",
    aggregator: "sum",
  });

  const [ordConfig, setOrdConfig] = useState<PivotConfig>({
    rows: ["year"],
    cols: ["status"],
    value: "orders",
    aggregator: "sum",
  });

  useEffect(() => {
    getRevenuePivot().then((r) => setRevenuePivotData(r.data));
    getOrdersPivot().then((r) => setOrdersPivotData(r.data));
  }, []);

  const data = activeTab === "revenue" ? revenuePivotData : ordersPivotData;
  const config = activeTab === "revenue" ? revConfig : ordConfig;
  const setConfig = activeTab === "revenue" ? setRevConfig : setOrdConfig;

  const revenueFields = ["year", "productLine", "country"];
  const ordersFields = ["year", "status", "country"];
  const fields = activeTab === "revenue" ? revenueFields : ordersFields;
  const valueFields = activeTab === "revenue" ? ["revenue", "units"] : ["orders", "revenue"];

  const { rowKeys, colKeys, cellMap, aggregate } = buildPivot(data, config);

  const isRevenue = config.value === "revenue";

  const rowTotals = rowKeys.map((rk) => {
    const vals = colKeys.flatMap((ck) => cellMap[`${rk}|||${ck}`] ?? []);
    const agg = aggregate(vals);
    return agg;
  });

  const colTotals = colKeys.map((ck) => {
    const vals = rowKeys.flatMap((rk) => cellMap[`${rk}|||${ck}`] ?? []);
    return aggregate(vals);
  });

  const grandTotal = aggregate(Object.values(cellMap).flat());

  return (
    <div className="p-8">
      <PageHeader title="Pivot Tables" subtitle="Interactive pivot analysis for revenue and orders" />

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("revenue")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "revenue" ? "bg-[#1e3a5f] text-white" : "bg-white border hover:bg-gray-50"}`}
        >Revenue Pivot</button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "orders" ? "bg-[#1e3a5f] text-white" : "bg-white border hover:bg-gray-50"}`}
        >Orders Pivot</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <h3 className="font-semibold text-gray-700 mb-4">Configure Pivot</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Row dimension</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={config.rows[0]}
              onChange={(e) => setConfig({ ...config, rows: [e.target.value] })}
            >
              {fields.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Column dimension</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={config.cols[0]}
              onChange={(e) => setConfig({ ...config, cols: [e.target.value] })}
            >
              {fields.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Value</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={config.value}
              onChange={(e) => setConfig({ ...config, value: e.target.value })}
            >
              {valueFields.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1">Aggregation</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={config.aggregator}
              onChange={(e) => setConfig({ ...config, aggregator: e.target.value as PivotConfig["aggregator"] })}
            >
              <option value="sum">Sum</option>
              <option value="count">Count</option>
              <option value="avg">Average</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 overflow-auto">
        <h3 className="font-semibold text-gray-700 mb-4">
          {config.rows[0]} × {config.cols[0]} — {config.aggregator} of {config.value}
        </h3>
        {rowKeys.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Loading data...</p>
        ) : (
          <table className="border-collapse text-sm min-w-full">
            <thead>
              <tr>
                <th className="bg-[#1e3a5f] text-white px-4 py-2 text-left font-semibold sticky left-0">
                  {config.rows[0]} \ {config.cols[0]}
                </th>
                {colKeys.map((ck) => (
                  <th key={ck} className="bg-[#1e3a5f] text-white px-4 py-2 text-right font-semibold whitespace-nowrap">
                    {ck}
                  </th>
                ))}
                <th className="bg-[#2a4f7c] text-white px-4 py-2 text-right font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              {rowKeys.map((rk, ri) => (
                <tr key={rk} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-2 font-semibold text-[#1e3a5f] bg-blue-50 border-r sticky left-0">{rk}</td>
                  {colKeys.map((ck) => {
                    const vals = cellMap[`${rk}|||${ck}`];
                    const agg = vals ? aggregate(vals) : null;
                    return (
                      <td key={ck} className="px-4 py-2 text-right border-b border-gray-100">
                        {agg !== null ? fmt(agg, isRevenue) : "—"}
                      </td>
                    );
                  })}
                  <td className="px-4 py-2 text-right font-bold bg-blue-50 border-l">
                    {rowTotals[ri] !== null ? fmt(rowTotals[ri]!, isRevenue) : "—"}
                  </td>
                </tr>
              ))}
              <tr className="font-bold bg-[#dbeafe]">
                <td className="px-4 py-2 sticky left-0 bg-[#dbeafe]">Grand Total</td>
                {colTotals.map((t, i) => (
                  <td key={i} className="px-4 py-2 text-right">
                    {t !== null ? fmt(t, isRevenue) : "—"}
                  </td>
                ))}
                <td className="px-4 py-2 text-right font-extrabold text-[#1e3a5f]">
                  {grandTotal !== null ? fmt(grandTotal, isRevenue) : "—"}
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
