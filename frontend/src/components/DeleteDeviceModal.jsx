import { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { deleteDevice } from "../services/api";

function DeleteDeviceModal({
                               device,
                               onClose,
                               onDeleted,
                           }) {
    const [confirmation, setConfirmation] = useState("");
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const confirmationMatches =
        confirmation.trim() === device.inventoryNumber;

    async function handleDelete(event) {
        event.preventDefault();
        setError("");

        if (!confirmationMatches) {
            setError(
                "Enter the correct inventory number to continue.",
            );
            return;
        }

        try {
            setDeleting(true);

            await deleteDevice(device.id);
            onDeleted(device.id);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div
            className="modal-overlay delete-modal-overlay"
            onMouseDown={onClose}
        >
            <div
                className="modal-card delete-device-modal"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <p className="eyebrow">DELETE ASSET</p>
                        <h2>Delete Device</h2>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                        aria-label="Close"
                        disabled={deleting}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="delete-warning">
                    <AlertTriangle size={26} />

                    <div>
                        <strong>This action cannot be undone</strong>

                        <p>
                            The device will be permanently removed. Devices
                            with maintenance history cannot be deleted.
                        </p>
                    </div>
                </div>

                <div className="delete-device-information">
                    <span>Selected Device</span>

                    <strong>
                        {device.inventoryNumber} · {device.brand}{" "}
                        {device.model}
                    </strong>
                </div>

                <form onSubmit={handleDelete}>
                    <label className="delete-confirmation-field">
            <span>
              Enter{" "}
                <strong>{device.inventoryNumber}</strong>{" "}
                to confirm
            </span>

                        <input
                            type="text"
                            value={confirmation}
                            onChange={(event) =>
                                setConfirmation(event.target.value)
                            }
                            placeholder={device.inventoryNumber}
                            autoComplete="off"
                            autoFocus
                        />
                    </label>

                    {error && (
                        <div className="form-error">{error}</div>
                    )}

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                            disabled={deleting}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="danger-button"
                            disabled={!confirmationMatches || deleting}
                        >
                            <Trash2 size={17} />

                            {deleting ? "Deleting..." : "Delete Device"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default DeleteDeviceModal;