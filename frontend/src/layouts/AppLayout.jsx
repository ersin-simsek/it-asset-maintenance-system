import { NavLink, Outlet } from "react-router-dom";
import {
    LayoutDashboard,
    MonitorCog,
    Wrench,
    LogOut,
} from "lucide-react";

const demo = import.meta.env.MODE === "demo";

function AppLayout() {
    const navigation = [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/devices", label: "Devices", icon: MonitorCog },
        { to: "/service-records", label: "Service Records", icon: Wrench },
    ];

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">
                        <MonitorCog size={24} />
                    </div>

                    <div>
                        <strong>IT Asset</strong>
                        <span>Maintenance System</span>
                    </div>
                </div>

                <nav className="navigation">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) =>
                                    `nav-link ${isActive ? "active" : ""}`
                                }
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="sidebar-footer">
                    <LogOut size={18} />
                    <a href={demo ? "./" : "/logout"} style={{ color: "inherit" }}>{demo ? "Reset demo" : "Sign out"}</a>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <span className="topbar-label">{demo ? "Interactive demo · Sample data" : "Mersin University"}</span>
                        <strong>{demo ? "Refresh to reset changes" : "IT Department"}</strong>
                    </div>

                    <div className="user-avatar">ES</div>
                </header>

                <div className="page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default AppLayout;