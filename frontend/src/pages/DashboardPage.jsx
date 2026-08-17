import { useEffect, useMemo, useState } from "react";
import {
    ArchiveX,
    CircleCheck,
    ClipboardCheck,
    ClipboardList,
    Inbox,
    Monitor,
    Clock,
    RotateCcw,
    ShieldAlert,
    Siren,
    TriangleAlert,
    Wrench,
} from "lucide-react";
import { getDevices, getServiceRecords } from "../services/api";

function formatStatus(status) {
    return status
        ? status
            .toLowerCase()
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ")
        : "-";
}

function formatDate(date) {
    if (!date) {
        return "-";
    }

    return new Date(date).toLocaleString("en-GB");
}

function DashboardPage() {
    const [devices, setDevices] = useState([]);
    const [serviceRecords, setServiceRecords] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadDashboardData() {
            try {
                setLoading(true);
                setError("");

                const [deviceData, serviceRecordData] = await Promise.all([
                    getDevices(),
                    getServiceRecords(),
                ]);

                setDevices(deviceData);
                setServiceRecords(serviceRecordData);
            } catch (requestError) {
                setError(requestError.message);
            } finally {
                setLoading(false);
            }
        }

        loadDashboardData();
    }, []);

    const recentDevices = useMemo(
        () =>
            [...devices]
                .sort((firstDevice, secondDevice) => secondDevice.id - firstDevice.id)
                .slice(0, 5),
        [devices],
    );

    const recentServiceRecords = useMemo(
        () =>
            [...serviceRecords]
                .sort(
                    (firstRecord, secondRecord) =>
                        new Date(secondRecord.openedAt).getTime() -
                        new Date(firstRecord.openedAt).getTime(),
                )
                .slice(0, 5),
        [serviceRecords],
    );

    const deviceCards = [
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
        {
            label: "Repaired",
            value: devices.filter((device) => device.status === "REPAIRED").length,
            icon: ClipboardCheck,
            color: "blue",
        },
        {
            label: "Out of Service",
            value: devices.filter(
                (device) => device.status === "OUT_OF_SERVICE",
            ).length,
            icon: ArchiveX,
            color: "red",
        },
    ];

    const serviceRecordCards = [
        {
            label: "Total Records",
            value: serviceRecords.length,
            icon: ClipboardList,
            color: "blue",
        },
        {
            label: "Received",
            value: serviceRecords.filter((record) => record.status === "RECEIVED")
                .length,
            icon: Inbox,
            color: "orange",
        },
        {
            label: "In Progress",
            value: serviceRecords.filter(
                (record) => record.status === "IN_PROGRESS",
            ).length,
            icon: Wrench,
            color: "blue",
        },
        {
            label: "Waiting for Part",
            value: serviceRecords.filter(
                (record) => record.status === "WAITING_FOR_PART",
            ).length,
            icon: Clock,
            color: "orange",
        },
        {
            label: "Completed",
            value: serviceRecords.filter((record) => record.status === "COMPLETED")
                .length,
            icon: CircleCheck,
            color: "green",
        },
        {
            label: "Returned",
            value: serviceRecords.filter((record) => record.status === "RETURNED")
                .length,
            icon: RotateCcw,
            color: "green",
        },
        {
            label: "High Priority",
            value: serviceRecords.filter((record) => record.priority === "HIGH")
                .length,
            icon: ShieldAlert,
            color: "orange",
        },
        {
            label: "Critical Priority",
            value: serviceRecords.filter((record) => record.priority === "CRITICAL")
                .length,
            icon: Siren,
            color: "red",
        },
    ];

    function renderCards(cards) {
        return cards.map((card) => {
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
        });
    }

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

            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div>
                        <h2>Device Overview</h2>
                        <p>Current status of all registered IT assets</p>
                    </div>
                </div>

                <div className="stat-grid dashboard-stat-grid">
                    {renderCards(deviceCards)}
                </div>
            </section>

            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div>
                        <h2>Maintenance Overview</h2>
                        <p>Current service record status and priority totals</p>
                    </div>
                </div>

                <div className="stat-grid">
                    {renderCards(serviceRecordCards)}
                </div>
            </section>

            <div className="dashboard-panel-grid">
                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Recent Devices</h2>
                            <p>Latest registered IT assets</p>
                        </div>
                    </div>

                    {loading ? (
                        <p className="empty-state">Loading devices...</p>
                    ) : recentDevices.length === 0 ? (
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
                                {recentDevices.map((device) => (
                                    <tr key={device.id}>
                                        <td className="inventory-number">
                                            {device.inventoryNumber}
                                        </td>

                                        <td>
                                            <strong>{device.brand}</strong>
                                            <span className="table-subtitle">
                                                {device.model}
                                            </span>
                                        </td>

                                        <td>{device.department || "-"}</td>

                                        <td>
                                            <span
                                                className={`status-badge ${device.status.toLowerCase()}`}
                                            >
                                                {formatStatus(device.status)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Recent Service Records</h2>
                            <p>Latest reported maintenance operations</p>
                        </div>
                    </div>

                    {loading ? (
                        <p className="empty-state">Loading service records...</p>
                    ) : recentServiceRecords.length === 0 ? (
                        <p className="empty-state">No service records created yet.</p>
                    ) : (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                <tr>
                                    <th>Record</th>
                                    <th>Device</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Opened At</th>
                                </tr>
                                </thead>

                                <tbody>
                                {recentServiceRecords.map((record) => (
                                    <tr key={record.id}>
                                        <td>
                                            <strong>#{record.id}</strong>
                                        </td>

                                        <td>
                                            <strong>
                                                {record.device?.inventoryNumber || "-"}
                                            </strong>
                                            <span className="table-subtitle">
                                                {record.device
                                                    ? `${record.device.brand} ${record.device.model}`
                                                    : "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`priority-badge ${record.priority.toLowerCase()}`}
                                            >
                                                {formatStatus(record.priority)}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${record.status.toLowerCase()}`}
                                            >
                                                {formatStatus(record.status)}
                                            </span>
                                        </td>

                                        <td>{formatDate(record.openedAt)}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

export default DashboardPage;