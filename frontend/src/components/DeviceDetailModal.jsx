import { useEffect, useState } from "react";
import { Monitor, Wrench, X } from "lucide-react";
import { getServiceRecordsByDeviceId } from "../services/api";

function formatValue(value) {
    return value || "-";
}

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

function DeviceDetailModal({ device, onClose }) {
    const [serviceRecords, setServiceRecords] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [historyError, setHistoryError] = useState("");

    useEffect(() => {
        async function loadMaintenanceHistory() {
            try {
                setLoadingHistory(true);
                setHistoryError("");

                const data = await getServiceRecordsByDeviceId(device.id);
                setServiceRecords(data);
            } catch (requestError) {
                setHistoryError(requestError.message);
            } finally {
                setLoadingHistory(false);
            }
        }

        loadMaintenanceHistory();
    }, [device.id]);

    return (
        <div className="modal-overlay" onMouseDown={onClose}>
            <div
                className="modal-card device-detail-modal"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <p className="eyebrow">DEVICE DETAILS</p>
                        <h2>{device.inventoryNumber}</h2>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="device-detail-hero">
                    <div className="device-detail-icon">
                        <Monitor size={28} />
                    </div>

                    <div>
                        <h3>
                            {device.brand} {device.model}
                        </h3>

                        <span
                            className={`status-badge status-${device.status?.toLowerCase()}`}
                        >
              {formatStatus(device.status)}
            </span>
                    </div>
                </div>

                <div className="device-information-grid">
                    <div>
                        <span>Inventory Number</span>
                        <strong>{formatValue(device.inventoryNumber)}</strong>
                    </div>

                    <div>
                        <span>Serial Number</span>
                        <strong>{formatValue(device.serialNumber)}</strong>
                    </div>

                    <div>
                        <span>Device Type</span>
                        <strong>{formatStatus(device.type)}</strong>
                    </div>

                    <div>
                        <span>Department</span>
                        <strong>{formatValue(device.department)}</strong>
                    </div>

                    <div>
                        <span>Location</span>
                        <strong>{formatValue(device.location)}</strong>
                    </div>

                    <div>
                        <span>Responsible Person</span>
                        <strong>{formatValue(device.responsiblePerson)}</strong>
                    </div>

                    <div>
                        <span>Purchase Date</span>
                        <strong>{formatValue(device.purchaseDate)}</strong>
                    </div>

                    <div>
                        <span>Current Status</span>
                        <strong>{formatStatus(device.status)}</strong>
                    </div>

                    <div className="form-field-full">
                        <span>Device Notes</span>
                        <strong>{formatValue(device.notes)}</strong>
                    </div>
                </div>

                <div className="form-section">
                    <div className="section-title-row">
                        <div>
                            <h3>Maintenance History</h3>
                            <p>
                                {serviceRecords.length} service records for this device
                            </p>
                        </div>

                        <Wrench size={21} />
                    </div>

                    {loadingHistory ? (
                        <p className="muted-text">
                            Loading maintenance history...
                        </p>
                    ) : historyError ? (
                        <div className="form-error">{historyError}</div>
                    ) : serviceRecords.length === 0 ? (
                        <div className="device-history-empty">
                            <Wrench size={28} />
                            <p>No maintenance history found for this device.</p>
                        </div>
                    ) : (
                        <div className="device-history-list">
                            {serviceRecords.map((record) => (
                                <div className="device-history-item" key={record.id}>
                                    <div className="device-history-header">
                                        <strong>Service Record #{record.id}</strong>

                                        <span
                                            className={`status-badge status-${record.status?.toLowerCase()}`}
                                        >
                      {formatStatus(record.status)}
                    </span>
                                    </div>

                                    <p>{record.reportedProblem}</p>

                                    <div className="device-history-meta">
                                        <span>{formatStatus(record.priority)} priority</span>
                                        <span>{formatDate(record.openedAt)}</span>
                                        <span>
                      {record.technicianName || "Not assigned"}
                    </span>
                                    </div>

                                    {record.diagnosis && (
                                        <div className="device-history-result">
                                            <span>Diagnosis</span>
                                            <p>{record.diagnosis}</p>
                                        </div>
                                    )}

                                    {record.actionTaken && (
                                        <div className="device-history-result">
                                            <span>Action Taken</span>
                                            <p>{record.actionTaken}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="modal-actions">
                    <button
                        type="button"
                        className="primary-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default DeviceDetailModal;