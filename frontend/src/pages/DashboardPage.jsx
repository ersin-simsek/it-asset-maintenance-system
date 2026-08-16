import { useEffect, useState } from "react";
import {
    Monitor,
    CircleCheck,
    TriangleAlert,
    Wrench,
} from "lucide-react";
import { getDevices } from "../services/api";

function DashboardPage() {
    const [devices, setDevices] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDevices()
            .then(setDevices)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const cards = [
        {
            label: "Total Devices",
            value: devices.length,
            icon: Monitor,
            color: "blue",
        },
        {
            label: "Active",
            value: devices.filter((device) => device.status === "ACTIVE").length,
            icon: CircleCheck,
            color: "green",
        },
        {
            label: "Faulty",
            value: devices.filter((device) => device.status === "FAULTY").length,
            icon: TriangleAlert,
            color: "red",
        },
        {
            label: "Under Maintenance",
            value: devices.filter(
                (device) => device.status === "UNDER_MAINTENANCE",
            ).length,
            icon: Wrench,
            color: "orange",
        },
    ];

    return (
        <>
            <section className="page-heading">
                <div>
                    <p className="eyebrow">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p>Monitor devices and maintenance operations.</p>
                </div>
            </section>

            {error && <div className="alert error">{error}</div>}

            <section className="stat-grid">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <article className="stat-card" key={card.label}>
                            <div className={`stat-icon ${card.color}`}>
                                <Icon size={23} />
                            </div>

                            <div>
                                <span>{card.label}</span>
                                <strong>{loading ? "—" : card.value}</strong>
                            </div>
                        </article>
                    );
                })}
            </section>

            <section className="panel">
                <div className="panel-heading">
                    <div>
                        <h2>Recent Devices</h2>
                        <p>Latest registered IT assets</p>
                    </div>
                </div>

                {loading ? (
                    <p className="empty-state">Loading devices...</p>
                ) : devices.length === 0 ? (
                    <p className="empty-state">No devices registered yet.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                            <tr>
                                <th>Inventory No.</th>
                                <th>Device</th>
                                <th>Department</th>
                                <th>Status</th>
                            </tr>
                            </thead>

                            <tbody>
                            {devices.slice(0, 5).map((device) => (
                                <tr key={device.id}>
                                    <td className="inventory-number">
                                        {device.inventoryNumber}
                                    </td>
                                    <td>
                                        <strong>{device.brand}</strong>
                                        <span className="table-subtitle">{device.model}</span>
                                    </td>
                                    <td>{device.department}</td>
                                    <td>
                      <span
                          className={`status-badge ${device.status.toLowerCase()}`}
                      >
                        {device.status.replaceAll("_", " ")}
                      </span>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );
}

export default DashboardPage;