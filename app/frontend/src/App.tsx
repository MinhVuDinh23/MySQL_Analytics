import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import CustomersPage from "./pages/CustomersPage";
import OrdersPage from "./pages/OrdersPage";
import RevenuePage from "./pages/RevenuePage";
import PivotPage from "./pages/PivotPage";
import { LayoutDashboard, Users, ShoppingCart, TrendingUp, Table2 } from "lucide-react";
import Chatbot from "./components/Chatbot";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/revenue", label: "Revenue", icon: TrendingUp },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/orders", label: "Orders", icon: ShoppingCart },
  { to: "/pivot", label: "Pivot Table", icon: Table2 },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden">
        <aside className="w-56 bg-[#1e3a5f] text-white flex flex-col shrink-0">
          <div className="px-6 py-5 border-b border-[#2a4f7c]">
            <h1 className="text-lg font-bold leading-tight">ClassicModels</h1>
            <p className="text-xs text-blue-300 mt-0.5">Analytics Dashboard</p>
          </div>
          <nav className="flex-1 py-4 px-3 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-blue-500 text-white font-semibold"
                      : "text-blue-100 hover:bg-[#2a4f7c]"
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/revenue" element={<RevenuePage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/pivot" element={<PivotPage />} />
          </Routes>
        </main>
      </div>
      <Chatbot />
    </BrowserRouter>
  );
}
