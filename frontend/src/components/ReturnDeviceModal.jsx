import { useState } from "react";
import { RotateCcw, X } from "lucide-react";
import {
    getServiceRecordById,
    returnDevice,
} from "../services/api";

function ReturnDeviceModal({ record, onClose, onReturned }) {
    const [formData, setFormData] = useState({
        returnedTo: "",
        returnNotes: "",
    });

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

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

        if (!formData.returnedTo.trim()) {
            setError("The name of the person receiving the device is required.");
            return;
        }

        try {
            setSubmitting(true);

            await returnDevice(record.id, {
                returnedTo: formData.returnedTo.trim(),
                returnNotes: formData.returnNotes.trim(),
            });

            const updatedServiceRecord = await getServiceRecordById(record.id);

            onReturned(updatedServiceRecord);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="modal-overlay return-modal-overlay"
            onMouseDown={(event) => {
                event.stopPropagation();
                onClose();
            }}
        >
            <div
                className="modal-card return-device-modal"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <p className="eyebrow">RETURN DEVICE</p>
                        <h2>Complete Device Handover</h2>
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

                <div className="return-device-summary">
                    <RotateCcw size={24} />

                    <div>
                        <span>Device</span>
                        <strong>
                            {record.device?.inventoryNumber || "-"} ·{" "}
                            {record.device
                                ? `${record.device.brand} ${record.device.model}`
                                : "-"}
                        </strong>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <label className="form-field-full">
                            Returned To
                            <input
                                type="text"
                                name="returnedTo"
                                value={formData.returnedTo}
                                onChange={handleChange}
                                placeholder="Full name of the person receiving the device"
                                autoFocus
                            />
                        </label>

                        <label className="form-field-full">
                            Return Notes
                            <textarea
                                name="returnNotes"
                                value={formData.returnNotes}
                                onChange={handleChange}
                                placeholder="Condition of the device and return information"
                                rows="4"
                            />
                        </label>
                    </div>

                    {error && <div className="form-error">{error}</div>}

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={submitting}
                        >
                            <RotateCcw size={17} />
                            {submitting ? "Returning..." : "Return Device"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ReturnDeviceModal;