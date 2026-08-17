import { useEffect, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import {
    getServiceRecordHandover,
    updateServiceRecord,
} from "../services/api";
import ReopenServiceRecordModal from "./ReopenServiceRecordModal";
import ReturnDeviceModal from "./ReturnDeviceModal";
import ServicePartsSection from "./ServicePartsSection";

function ServiceRecordDetailModal({
                                      record,
                                      onClose,
                                      onUpdated,
                                  }) {
    const [formData, setFormData] = useState({
        diagnosis: record.diagnosis || "",
        actionTaken: record.actionTaken || "",
        status: record.status || "RECEIVED",
        technicianName: record.technicianName || "",
        notes: record.notes || "",
    });

    const [handover, setHandover] = useState(null);
    const [loadingHandover, setLoadingHandover] = useState(true);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [showReopenModal, setShowReopenModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadHandover() {
            try {
                setLoadingHandover(true);

                const data = await getServiceRecordHandover(record.id);
                setHandover(data);
            } catch {
                setHandover(null);
            } finally {
                setLoadingHandover(false);
            }
        }

        loadHandover();
    }, [record.id, record.status]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((currentData) => ({
            ...currentData,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (
            formData.status === "COMPLETED" &&
            (!formData.diagnosis.trim() ||
                !formData.actionTaken.trim())
        ) {
            setError(
                "Diagnosis and action taken are required before completing the repair.",
            );
            return;
        }

        try {
            setSaving(true);

            const updatedRecord = await updateServiceRecord(record.id, {
                diagnosis: formData.diagnosis,
                actionTaken: formData.actionTaken,
                status: formData.status,
                technicianName: formData.technicianName,
                notes: formData.notes,
            });

            onUpdated(updatedRecord);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    function handleDeviceReturned(returnedRecord) {
        onUpdated(returnedRecord);
        setShowReturnModal(false);
    }

    function handleRecordReopened(reopenedRecord) {
        onUpdated(reopenedRecord);
        setShowReopenModal(false);
    }

    return (
        <>
            <div className="modal-overlay" onMouseDown={onClose}>
                <div
                    className="modal-card service-detail-modal"
                    onMouseDown={(event) => event.stopPropagation()}
                >
                    <div className="modal-header">
                        <div>
                            <p className="eyebrow">
                                SERVICE RECORD #{record.id}
                            </p>

                            <h2>Maintenance Details</h2>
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

                    <div className="service-detail-summary">
                        <div>
                            <span>Inventory Number</span>
                            <strong>
                                {record.device?.inventoryNumber || "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Device</span>
                            <strong>
                                {record.device
                                    ? `${record.device.brand} ${record.device.model}`
                                    : "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Reported Problem</span>
                            <strong>{record.reportedProblem || "-"}</strong>
                        </div>

                        <div>
                            <span>Priority</span>
                            <strong>{record.priority || "-"}</strong>
                        </div>

                        <div>
                            <span>Current Status</span>
                            <strong>{record.status || "-"}</strong>
                        </div>

                        <div>
                            <span>Completed At</span>
                            <strong>
                                {record.completedAt
                                    ? new Date(
                                        record.completedAt,
                                    ).toLocaleString("en-GB")
                                    : "-"}
                            </strong>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-section">
                            <h3>Maintenance Process</h3>

                            <div className="form-grid">
                                <label>
                                    Status
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        disabled={
                                            record.status === "RETURNED"
                                        }
                                    >
                                        <option value="RECEIVED">
                                            Received
                                        </option>

                                        <option value="IN_PROGRESS">
                                            In Progress
                                        </option>

                                        <option value="WAITING_FOR_PART">
                                            Waiting for Part
                                        </option>

                                        <option value="COMPLETED">
                                            Completed
                                        </option>

                                        {record.status === "RETURNED" && (
                                            <option value="RETURNED">
                                                Returned
                                            </option>
                                        )}
                                    </select>
                                </label>

                                <label>
                                    Technician Name
                                    <input
                                        type="text"
                                        name="technicianName"
                                        value={formData.technicianName}
                                        onChange={handleChange}
                                        placeholder="Technician name"
                                        disabled={
                                            record.status === "RETURNED"
                                        }
                                    />
                                </label>

                                <label className="form-field-full">
                                    Diagnosis
                                    <textarea
                                        name="diagnosis"
                                        value={formData.diagnosis}
                                        onChange={handleChange}
                                        placeholder="Describe the diagnosed problem"
                                        rows="3"
                                        disabled={
                                            record.status === "RETURNED"
                                        }
                                    />
                                </label>

                                <label className="form-field-full">
                                    Action Taken
                                    <textarea
                                        name="actionTaken"
                                        value={formData.actionTaken}
                                        onChange={handleChange}
                                        placeholder="Describe the repair actions"
                                        rows="3"
                                        disabled={
                                            record.status === "RETURNED"
                                        }
                                    />
                                </label>

                                <label className="form-field-full">
                                    Notes
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        placeholder="Additional maintenance notes"
                                        rows="3"
                                        disabled={
                                            record.status === "RETURNED"
                                        }
                                    />
                                </label>
                            </div>
                        </div>

                        <ServicePartsSection
                            serviceRecordId={record.id}
                            readOnly={record.status === "RETURNED"}
                        />

                        <div className="form-section">
                            <h3>Initial Handover Information</h3>

                            {loadingHandover ? (
                                <p className="muted-text">
                                    Loading handover information...
                                </p>
                            ) : handover ? (
                                <div className="handover-information">
                                    <div>
                                        <span>Delivered By</span>
                                        <strong>
                                            {handover.deliveredByFirstName}{" "}
                                            {handover.deliveredByLastName}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Phone</span>
                                        <strong>
                                            {handover.phoneNumber || "-"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Department</span>
                                        <strong>
                                            {handover.department || "-"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Delivery Date</span>
                                        <strong>
                                            {handover.deliveryDate
                                                ? new Date(
                                                    handover.deliveryDate,
                                                ).toLocaleString("en-GB")
                                                : "-"}
                                        </strong>
                                    </div>

                                    <div className="form-field-full">
                                        <span>Handover Notes</span>
                                        <strong>
                                            {handover.notes || "-"}
                                        </strong>
                                    </div>
                                </div>
                            ) : (
                                <p className="muted-text">
                                    Handover information could not be loaded.
                                </p>
                            )}
                        </div>

                        {record.status === "RETURNED" && handover && (
                            <div className="form-section">
                                <h3>Return Information</h3>

                                <div className="handover-information">
                                    <div>
                                        <span>Returned To</span>
                                        <strong>
                                            {handover.returnedTo || "-"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Return Date</span>
                                        <strong>
                                            {handover.returnDate
                                                ? new Date(
                                                    handover.returnDate,
                                                ).toLocaleString("en-GB")
                                                : "-"}
                                        </strong>
                                    </div>

                                    <div className="form-field-full">
                                        <span>Return Notes</span>
                                        <strong>
                                            {handover.returnNotes || "-"}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="form-error">{error}</div>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={onClose}
                            >
                                Close
                            </button>

                            {record.status !== "RETURNED" && (
                                <button
                                    type="submit"
                                    className="secondary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            )}

                            {record.status === "COMPLETED" && (
                                <button
                                    type="button"
                                    className="primary-button"
                                    onClick={() =>
                                        setShowReturnModal(true)
                                    }
                                >
                                    <RotateCcw size={17} />
                                    Return Device
                                </button>
                            )}

                            {record.status === "RETURNED" && (
                                <button
                                    type="button"
                                    className="danger-button"
                                    onClick={() =>
                                        setShowReopenModal(true)
                                    }
                                >
                                    <RotateCcw size={17} />
                                    Reopen Record
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {showReturnModal && (
                <ReturnDeviceModal
                    record={record}
                    onClose={() => setShowReturnModal(false)}
                    onReturned={handleDeviceReturned}
                />
            )}

            {showReopenModal && (
                <ReopenServiceRecordModal
                    record={record}
                    onClose={() => setShowReopenModal(false)}
                    onReopened={handleRecordReopened}
                />
            )}
        </>
    );
}

export default ServiceRecordDetailModal;