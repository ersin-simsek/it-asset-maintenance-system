import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    Plus,
    Search,
    SlidersHorizontal,
    Wrench,
    X,
} from "lucide-react";
import {
    createServiceRecord,
    getDevices,
    getServiceRecords,
} from "../services/api";
import ServiceRecordFormModal from "../components/ServiceRecordFormModal";
import ServiceRecordDetailModal from "../components/ServiceRecordDetailModal";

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

function compareText(firstValue, secondValue) {
    return String(firstValue || "").localeCompare(
        String(secondValue || ""),
        "en",
        {
            numeric: true,
            sensitivity: "base",
        },
    );
}

const priorityOrder = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
    CRITICAL: 4,
};

function ServiceRecordsPage() {
    const [serviceRecords, setServiceRecords] = useState([]);
    const [devices, setDevices] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [priorityFilter, setPriorityFilter] = useState("ALL");
    const [technicianFilter, setTechnicianFilter] = useState("ALL");
    const [sortOption, setSortOption] = useState("NEWEST");
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    useEffect(() => {
        async function loadPageData() {
            try {
                setLoading(true);
                setError("");

                const [serviceRecordData, deviceData] = await Promise.all([
                    getServiceRecords(),
                    getDevices(),
                ]);

                setServiceRecords(serviceRecordData);
                setDevices(deviceData);
            } catch (requestError) {
                setError(requestError.message);
            } finally {
                setLoading(false);
            }
        }

        loadPageData();
    }, []);

    const statusOptions = useMemo(
        () =>
            [
                ...new Set(
                    serviceRecords
                        .map((record) => record.status)
                        .filter(Boolean),
                ),
            ].sort(compareText),
        [serviceRecords],
    );

    const priorityOptions = useMemo(
        () =>
            [
                ...new Set(
                    serviceRecords
                        .map((record) => record.priority)
                        .filter(Boolean),
                ),
            ].sort(
                (firstPriority, secondPriority) =>
                    (priorityOrder[secondPriority] || 0) -
                    (priorityOrder[firstPriority] || 0),
            ),
        [serviceRecords],
    );

    const technicianOptions = useMemo(
        () =>
            [
                ...new Set(
                    serviceRecords
                        .map((record) => record.technicianName)
                        .filter(Boolean),
                ),
            ].sort(compareText),
        [serviceRecords],
    );

    const filteredRecords = useMemo(() => {
        const normalizedSearch = searchTerm.toLowerCase().trim();

        const matchingRecords = serviceRecords.filter((record) => {
            const searchableValues = [
                record.id,
                record.device?.inventoryNumber,
                record.device?.brand,
                record.device?.model,
                record.reportedProblem,
                record.technicianName,
                record.status,
                record.priority,
            ];

            const matchesSearch =
                !normalizedSearch ||
                searchableValues.some((value) =>
                    String(value || "")
                        .toLowerCase()
                        .includes(normalizedSearch),
                );

            const matchesStatus =
                statusFilter === "ALL" || record.status === statusFilter;

            const matchesPriority =
                priorityFilter === "ALL" ||
                record.priority === priorityFilter;

            const matchesTechnician =
                technicianFilter === "ALL" ||
                record.technicianName === technicianFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesTechnician
            );
        });

        return [...matchingRecords].sort((firstRecord, secondRecord) => {
            switch (sortOption) {
                case "OLDEST":
                    return (
                        new Date(firstRecord.openedAt).getTime() -
                        new Date(secondRecord.openedAt).getTime()
                    );
                case "DEVICE_ASC":
                    return compareText(
                        firstRecord.device?.inventoryNumber,
                        secondRecord.device?.inventoryNumber,
                    );
                case "DEVICE_DESC":
                    return compareText(
                        secondRecord.device?.inventoryNumber,
                        firstRecord.device?.inventoryNumber,
                    );
                case "PRIORITY_HIGH":
                    return (
                        (priorityOrder[secondRecord.priority] || 0) -
                        (priorityOrder[firstRecord.priority] || 0) ||
                        new Date(secondRecord.openedAt).getTime() -
                        new Date(firstRecord.openedAt).getTime()
                    );
                case "PRIORITY_LOW":
                    return (
                        (priorityOrder[firstRecord.priority] || 0) -
                        (priorityOrder[secondRecord.priority] || 0) ||
                        new Date(secondRecord.openedAt).getTime() -
                        new Date(firstRecord.openedAt).getTime()
                    );
                case "NEWEST":
                default:
                    return (
                        new Date(secondRecord.openedAt).getTime() -
                        new Date(firstRecord.openedAt).getTime()
                    );
            }
        });
    }, [
        serviceRecords,
        searchTerm,
        statusFilter,
        priorityFilter,
        technicianFilter,
        sortOption,
    ]);

    const hasActiveFilters =
        searchTerm.trim() !== "" ||
        statusFilter !== "ALL" ||
        priorityFilter !== "ALL" ||
        technicianFilter !== "ALL" ||
        sortOption !== "NEWEST";

    function clearFilters() {
        setSearchTerm("");
        setStatusFilter("ALL");
        setPriorityFilter("ALL");
        setTechnicianFilter("ALL");
        setSortOption("NEWEST");
    }

    async function handleRecordCreated(formData) {
        try {
            setCreating(true);
            setError("");

            const createdRecord = await createServiceRecord(formData);

            setServiceRecords((currentRecords) => [
                createdRecord,
                ...currentRecords,
            ]);

            if (createdRecord.device) {
                setDevices((currentDevices) =>
                    currentDevices.map((device) =>
                        device.id === createdRecord.device.id
                            ? createdRecord.device
                            : device,
                    ),
                );
            }

            setShowCreateModal(false);
        } catch (requestError) {
            setError(requestError.message);
            throw requestError;
        } finally {
            setCreating(false);
        }
    }

    function handleRecordUpdated(updatedRecord) {
        setServiceRecords((currentRecords) =>
            currentRecords.map((record) =>
                record.id === updatedRecord.id ? updatedRecord : record,
            ),
        );

        if (updatedRecord.device) {
            setDevices((currentDevices) =>
                currentDevices.map((device) =>
                    device.id === updatedRecord.device.id
                        ? updatedRecord.device
                        : device,
                ),
            );
        }

        setSelectedRecord(updatedRecord);
    }

    return (
        <div className="page-container">
            <div className="page-heading-row">
                <div>
                    <p className="eyebrow">MAINTENANCE MANAGEMENT</p>
                    <h1>Service Records</h1>
                    <p className="page-description">
                        Track device faults, diagnoses and maintenance operations.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                        setError("");
                        setShowCreateModal(true);
                    }}
                >
                    <Plus size={18} />
                    New Service Record
                </button>
            </div>

            {error && !showCreateModal && (
                <div className="form-error page-error">{error}</div>
            )}

            <div className="table-card">
                <div className="table-toolbar">
                    <div>
                        <h2>Maintenance Records</h2>
                        <p>
                            Showing {filteredRecords.length} of{" "}
                            {serviceRecords.length} record(s)
                        </p>
                    </div>

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search service records..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />
                    </div>
                </div>

                <div className="device-filter-bar">
                    <div className="filter-bar-title">
                        <SlidersHorizontal size={18} />
                        <span>Filters</span>
                    </div>

                    <label className="filter-field">
                        <span>Status</span>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All statuses</option>

                            {statusOptions.map((status) => (
                                <option value={status} key={status}>
                                    {formatStatus(status)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Priority</span>

                        <select
                            value={priorityFilter}
                            onChange={(event) =>
                                setPriorityFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All priorities</option>

                            {priorityOptions.map((priority) => (
                                <option value={priority} key={priority}>
                                    {formatStatus(priority)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Technician</span>

                        <select
                            value={technicianFilter}
                            onChange={(event) =>
                                setTechnicianFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All technicians</option>

                            {technicianOptions.map((technician) => (
                                <option value={technician} key={technician}>
                                    {technician}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Sort By</span>

                        <select
                            value={sortOption}
                            onChange={(event) =>
                                setSortOption(event.target.value)
                            }
                        >
                            <option value="NEWEST">Newest first</option>
                            <option value="OLDEST">Oldest first</option>
                            <option value="DEVICE_ASC">Device A–Z</option>
                            <option value="DEVICE_DESC">Device Z–A</option>
                            <option value="PRIORITY_HIGH">
                                Highest priority
                            </option>
                            <option value="PRIORITY_LOW">
                                Lowest priority
                            </option>
                        </select>
                    </label>

                    <button
                        type="button"
                        className="clear-filter-button"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                    >
                        <X size={16} />
                        Clear
                    </button>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <p>Loading service records...</p>
                    </div>
                ) : error && serviceRecords.length === 0 ? (
                    <div className="empty-state error-state">
                        <p>{error}</p>
                    </div>
                ) : filteredRecords.length === 0 ? (
                    <div className="empty-state">
                        <Wrench size={38} />
                        <h3>No service records found</h3>
                        <p>No records match the selected filters.</p>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="empty-state-action"
                                onClick={clearFilters}
                            >
                                Clear all filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>Record</th>
                                <th>Device</th>
                                <th>Reported Problem</th>
                                <th>Technician</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Opened At</th>
                                <th>Details</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredRecords.map((record) => (
                                <tr key={record.id}>
                                    <td>
                                        <strong>#{record.id}</strong>
                                    </td>

                                    <td>
                                        <div className="table-primary-text">
                                            {record.device?.inventoryNumber || "-"}
                                        </div>

                                        <div className="table-secondary-text">
                                            {record.device
                                                ? `${record.device.brand} ${record.device.model}`
                                                : "-"}
                                        </div>
                                    </td>

                                    <td>{record.reportedProblem || "-"}</td>

                                    <td>
                                        {record.technicianName || "Not assigned"}
                                    </td>

                                    <td>
                                        <span
                                            className={`priority-badge priority-${record.priority?.toLowerCase()}`}
                                        >
                                            {formatStatus(record.priority)}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={`status-badge status-${record.status?.toLowerCase()}`}
                                        >
                                            {formatStatus(record.status)}
                                        </span>
                                    </td>

                                    <td>{formatDate(record.openedAt)}</td>

                                    <td>
                                        <button
                                            type="button"
                                            className="table-action-button"
                                            onClick={() =>
                                                setSelectedRecord(record)
                                            }
                                        >
                                            <Eye size={17} />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showCreateModal && (
                <ServiceRecordFormModal
                    devices={devices}
                    onClose={() => {
                        if (!creating) {
                            setShowCreateModal(false);
                        }
                    }}
                    onSubmit={handleRecordCreated}
                />
            )}

            {selectedRecord && (
                <ServiceRecordDetailModal
                    key={`${selectedRecord.id}-${selectedRecord.status}`}
                    record={selectedRecord}
                    onClose={() => setSelectedRecord(null)}
                    onUpdated={handleRecordUpdated}
                />
            )}
        </div>
    );
}

export default ServiceRecordsPage;