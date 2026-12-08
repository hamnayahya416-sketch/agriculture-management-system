import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.js";
import ProtectedRoute from "./routes/ProtectedRoute.js";
import AdminRoute from "./routes/AdminRoute.js";
import AppShell from "./components/common/AppShell.js";
import Toast from "./components/common/Toast.js";
import Login from "./pages/Login.js";
import Dashboard from "./pages/Dashboard.js";
import Crops from "./pages/Crops.js";
import HarvestOrders from "./pages/HarvestOrders.js";
import Buyers from "./pages/Buyers.js";
import Tasks from "./pages/Tasks.js";
import Expenses from "./pages/Expenses.js";
import Inventory from "./pages/Inventory.js";
import Workers from "./pages/Workers.js";
import Attendance from "./pages/Attendance.js";
import Equipment from "./pages/Equipment.js";
import Maintenance from "./pages/Maintenance.js";
import Users from "./pages/Users.js";
import Reports from "./pages/Reports.js";
import NotFound from "./pages/NotFound.js";

export default function App() {
  return (
    <AuthProvider>
      <Toast />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/crops" element={<Crops />} />
            <Route path="/harvest-orders" element={<HarvestOrders />} />
            <Route path="/buyers" element={<Buyers />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/workers" element={<Workers />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route
              path="/users"
              element={
                <AdminRoute>
                  <Users />
                </AdminRoute>
              }
            />
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
