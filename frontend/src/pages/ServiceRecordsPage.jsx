import { useEffect, useMemo, useState } from "react";
import { Eye, Plus, Search, Wrench } from "lucide-react";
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

function ServiceRecordsPage() {
    const [serviceRecords, setServiceRecords] = useState([]);
    const [devices, setDevices] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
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

    const filteredRecords = useMemo(() => {
        const normalizedSearch = searchTerm.toLowerCase().trim();

        if (!normalizedSearch) {
            return serviceRecords;
        }

        return serviceRecords.filter((record) => {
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

            return searchableValues.some((value) =>
                String(value || "")
                    .toLowerCase()
                    .includes(normalizedSearch),
            );
        });
    }, [serviceRecords, searchTerm]);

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
                        <p>{serviceRecords.length} records in total</p>
                    </div>

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search service records..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                    </div>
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
                        <p>
                            Create a service record when a device is delivered for repair.
                        </p>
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

                                    <td>{record.technicianName || "Not assigned"}</td>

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
                                            onClick={() => setSelectedRecord(record)}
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