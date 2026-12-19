import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import DevicesPage from "./pages/DevicesPage";
import ServiceRecordsPage from "./pages/ServiceRecordsPage";
import "./App.css";

const Router = import.meta.env.MODE === "demo" ? HashRouter : BrowserRouter;

function App() {
  return (
      <Router>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/devices" element={<DevicesPage />} />
            <Route path="/service-records" element={<ServiceRecordsPage />} />
          </Route>
        </Routes>
      </Router>
  );
}

export default App;