import { useState } from "react";
import { LoaderCircle, X } from "lucide-react";

function ServiceRecordFormModal({ devices, onClose, onSubmit }) {
    const [form, setForm] = useState({
        deviceId: devices[0]?.id?.toString() || "",
        reportedProblem: "",
        priority: "MEDIUM",
        technicianName: "",
        serviceNotes: "",
        deliveredByFirstName: "",
        deliveredByLastName: "",
        phoneNumber: "",
        department: devices[0]?.department || "",
        handoverNotes: "",
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));

        if (name === "deviceId") {
            const selectedDevice = devices.find(
                (device) => device.id === Number(value),
            );

            if (selectedDevice) {
                setForm((currentForm) => ({
                    ...currentForm,
                    deviceId: value,
                    department: selectedDevice.department,
                }));
            }
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        const payload = {
            ...form,
            deviceId: Number(form.deviceId),
            technicianName: form.technicianName || null,
            serviceNotes: form.serviceNotes || null,
            handoverNotes: form.handoverNotes || null,
        };

        try {
            await onSubmit(payload);
        } catch (submitError) {
            setError(submitError.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="modal-backdrop">
            <section className="modal">
                <header className="modal-header">
                    <div>
                        <p className="eyebrow">DEVICE INTAKE</p>
                        <h2>New Service Record</h2>
                    </div>

                    <button
                        className="icon-button"
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && <div className="alert error">{error}</div>}

                        <div className="form-section">
                            <h3>Service Information</h3>

                            <div className="form-grid">
                                <label className="full-width">
                                    Device *
                                    <select
                                        name="deviceId"
                                        value={form.deviceId}
                                        onChange={handleChange}
                                        required
                                    >
                                        {devices.map((device) => (
                                            <option key={device.id} value={device.id}>
                                                {device.inventoryNumber} — {device.brand}{" "}
                                                {device.model}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="full-width">
                                    Reported Problem *
                                    <textarea
                                        name="reportedProblem"
                                        value={form.reportedProblem}
                                        onChange={handleChange}
                                        rows="3"
                                        placeholder="Describe the reported fault"
                                        required
                                    />
                                </label>

                                <label>
                                    Priority *
                                    <select
                                        name="priority"
                                        value={form.priority}
                                        onChange={handleChange}
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                        <option value="CRITICAL">Critical</option>
                                    </select>
                                </label>

                                <label>
                                    Technician
                                    <input
                                        name="technicianName"
                                        value={form.technicianName}
                                        onChange={handleChange}
                                        placeholder="Assigned technician"
                                    />
                                </label>

                                <label className="full-width">
                                    Service Notes
                                    <textarea
                                        name="serviceNotes"
                                        value={form.serviceNotes}
                                        onChange={handleChange}
                                        rows="2"
                                        placeholder="Initial technical notes"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Delivered By</h3>

                            <div className="form-grid">
                                <label>
                                    First Name *
                                    <input
                                        name="deliveredByFirstName"
                                        value={form.deliveredByFirstName}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Last Name *
                                    <input
                                        name="deliveredByLastName"
                                        value={form.deliveredByLastName}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Phone Number *
                                    <input
                                        name="phoneNumber"
                                        value={form.phoneNumber}
                                        onChange={handleChange}
                                        placeholder="+90 555 000 00 00"
                                        required
                                    />
                                </label>

                                <label>
                                    Department *
                                    <input
                                        name="department"
                                        value={form.department}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label className="full-width">
                                    Handover Notes
                                    <textarea
                                        name="handoverNotes"
                                        value={form.handoverNotes}
                                        onChange={handleChange}
                                        rows="2"
                                        placeholder="Accessories or physical condition"
                                    />
                                </label>
                            </div>
                        </div>
                    </div>

                    <footer className="modal-footer">
                        <button
                            className="secondary-button"
                            type="button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="primary-button"
                            type="submit"
                            disabled={submitting || devices.length === 0}
                        >
                            {submitting && (
                                <LoaderCircle className="spin" size={17} />
                            )}
                            {submitting ? "Creating..." : "Create Service Record"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}

export default ServiceRecordFormModal;