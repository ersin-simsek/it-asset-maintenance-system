import { useState } from "react";
import { AlertTriangle, RotateCcw, X } from "lucide-react";
import { reopenServiceRecord } from "../services/api";

function ReopenServiceRecordModal({
                                      record,
                                      onClose,
                                      onReopened,
                                  }) {
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!reason.trim()) {
            setError("A correction reason is required.");
            return;
        }

        try {
            setSubmitting(true);

            const reopenedRecord = await reopenServiceRecord(record.id, {
                reason: reason.trim(),
            });

            onReopened(reopenedRecord);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="modal-overlay reopen-modal-overlay"
            onMouseDown={(event) => {
                event.stopPropagation();
                onClose();
            }}
        >
            <div
                className="modal-card reopen-record-modal"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <p className="eyebrow">CORRECT RETURN OPERATION</p>
                        <h2>Reopen Service Record</h2>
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

                <div className="reopen-warning">
                    <AlertTriangle size={24} />

                    <div>
                        <strong>Return information will be cancelled</strong>
                        <p>
                            The service record will return to Completed and the device
                            status will return to Repaired.
                        </p>
                    </div>
                </div>

                <div className="return-device-summary">
                    <RotateCcw size={24} />

                    <div>
                        <span>Service Record</span>
                        <strong>
                            #{record.id} · {record.device?.inventoryNumber || "-"}
                        </strong>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <label className="form-field-full">
                            Correction Reason
                            <textarea
                                value={reason}
                                onChange={(event) => setReason(event.target.value)}
                                placeholder="Explain why this returned record must be reopened"
                                rows="4"
                                maxLength="500"
                                autoFocus
                            />
                        </label>
                    </div>

                    <p className="character-counter">
                        {reason.length}/500 characters
                    </p>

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
                            className="danger-button"
                            disabled={submitting}
                        >
                            <RotateCcw size={17} />
                            {submitting ? "Reopening..." : "Reopen Record"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ReopenServiceRecordModal;