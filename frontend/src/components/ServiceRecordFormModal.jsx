import { useState } from "react";
import { LoaderCircle, X } from "lucide-react";

function requiredFieldError(value, fieldName) {
    return value.trim() ? "" : `${fieldName} is required.`;
}

function optionalText(value) {
    const trimmedValue = value.trim();

    return trimmedValue || null;
}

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

    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        if (name === "deviceId") {
            const selectedDevice = devices.find(
                (device) => device.id === Number(value),
            );

            setForm((currentForm) => ({
                ...currentForm,
                deviceId: value,
                department:
                    selectedDevice?.department ||
                    currentForm.department,
            }));
        } else {
            setForm((currentForm) => ({
                ...currentForm,
                [name]: value,
            }));
        }

        setFieldErrors((currentErrors) => ({
            ...currentErrors,
            [name]: "",
        }));
    }

    function validateForm() {
        const validationErrors = {
            deviceId: form.deviceId
                ? ""
                : "Device is required.",
            reportedProblem: requiredFieldError(
                form.reportedProblem,
                "Reported problem",
            ),
            deliveredByFirstName: requiredFieldError(
                form.deliveredByFirstName,
                "First name",
            ),
            deliveredByLastName: requiredFieldError(
                form.deliveredByLastName,
                "Last name",
            ),
            phoneNumber: requiredFieldError(
                form.phoneNumber,
                "Phone number",
            ),
            department: requiredFieldError(
                form.department,
                "Department",
            ),
        };

        const activeErrors = Object.fromEntries(
            Object.entries(validationErrors).filter(
                ([, message]) => message,
            ),
        );

        setFieldErrors(activeErrors);

        return Object.keys(activeErrors).length === 0;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!validateForm()) {
            setError("Please correct the highlighted fields.");
            return;
        }

        const payload = {
            deviceId: Number(form.deviceId),
            reportedProblem: form.reportedProblem.trim(),
            priority: form.priority,
            technicianName: optionalText(
                form.technicianName,
            ),
            serviceNotes: optionalText(form.serviceNotes),
            deliveredByFirstName:
                form.deliveredByFirstName.trim(),
            deliveredByLastName:
                form.deliveredByLastName.trim(),
            phoneNumber: form.phoneNumber.trim(),
            department: form.department.trim(),
            handoverNotes: optionalText(form.handoverNotes),
        };

        try {
            setSubmitting(true);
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
                        disabled={submitting}
                    >
                        <X size={20} />
                    </button>
                </header>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="modal-body">
                        {error && (
                            <div className="alert error">{error}</div>
                        )}

                        <div className="form-section">
                            <h3>Service Information</h3>

                            <div className="form-grid">
                                <label className="full-width">
                                    Device *
                                    <select
                                        className={
                                            fieldErrors.deviceId
                                                ? "input-error"
                                                : ""
                                        }
                                        name="deviceId"
                                        value={form.deviceId}
                                        onChange={handleChange}
                                        disabled={devices.length === 0}
                                    >
                                        {devices.length === 0 && (
                                            <option value="">
                                                No devices available
                                            </option>
                                        )}

                                        {devices.map((device) => (
                                            <option
                                                key={device.id}
                                                value={device.id}
                                            >
                                                {device.inventoryNumber} —{" "}
                                                {device.brand} {device.model}
                                            </option>
                                        ))}
                                    </select>

                                    {fieldErrors.deviceId && (
                                        <span className="field-error-message">
                                            {fieldErrors.deviceId}
                                        </span>
                                    )}
                                </label>

                                <label className="full-width">
                                    Reported Problem *
                                    <textarea
                                        className={
                                            fieldErrors.reportedProblem
                                                ? "input-error"
                                                : ""
                                        }
                                        name="reportedProblem"
                                        value={form.reportedProblem}
                                        onChange={handleChange}
                                        rows="3"
                                        placeholder="Describe the reported fault"
                                        maxLength="2000"
                                    />

                                    <span className="character-counter">
                                        {form.reportedProblem.length}/2000
                                    </span>

                                    {fieldErrors.reportedProblem && (
                                        <span className="field-error-message">
                                            {fieldErrors.reportedProblem}
                                        </span>
                                    )}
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
                                        <option value="CRITICAL">
                                            Critical
                                        </option>
                                    </select>
                                </label>

                                <label>
                                    Technician
                                    <input
                                        name="technicianName"
                                        value={form.technicianName}
                                        onChange={handleChange}
                                        placeholder="Assigned technician"
                                        maxLength="150"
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
                                        maxLength="3000"
                                    />

                                    <span className="character-counter">
                                        {form.serviceNotes.length}/3000
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Delivered By</h3>

                            <div className="form-grid">
                                <label>
                                    First Name *
                                    <input
                                        className={
                                            fieldErrors.deliveredByFirstName
                                                ? "input-error"
                                                : ""
                                        }
                                        name="deliveredByFirstName"
                                        value={form.deliveredByFirstName}
                                        onChange={handleChange}
                                        maxLength="100"
                                    />

                                    {fieldErrors.deliveredByFirstName && (
                                        <span className="field-error-message">
                                            {
                                                fieldErrors.deliveredByFirstName
                                            }
                                        </span>
                                    )}
                                </label>

                                <label>
                                    Last Name *
                                    <input
                                        className={
                                            fieldErrors.deliveredByLastName
                                                ? "input-error"
                                                : ""
                                        }
                                        name="deliveredByLastName"
                                        value={form.deliveredByLastName}
                                        onChange={handleChange}
                                        maxLength="100"
                                    />

                                    {fieldErrors.deliveredByLastName && (
                                        <span className="field-error-message">
                                            {
                                                fieldErrors.deliveredByLastName
                                            }
                                        </span>
                                    )}
                                </label>

                                <label>
                                    Phone Number *
                                    <input
                                        className={
                                            fieldErrors.phoneNumber
                                                ? "input-error"
                                                : ""
                                        }
                                        name="phoneNumber"
                                        type="tel"
                                        value={form.phoneNumber}
                                        onChange={handleChange}
                                        placeholder="+90 555 000 00 00"
                                        maxLength="30"
                                    />

                                    {fieldErrors.phoneNumber && (
                                        <span className="field-error-message">
                                            {fieldErrors.phoneNumber}
                                        </span>
                                    )}
                                </label>

                                <label>
                                    Department *
                                    <input
                                        className={
                                            fieldErrors.department
                                                ? "input-error"
                                                : ""
                                        }
                                        name="department"
                                        value={form.department}
                                        onChange={handleChange}
                                        maxLength="150"
                                    />

                                    {fieldErrors.department && (
                                        <span className="field-error-message">
                                            {fieldErrors.department}
                                        </span>
                                    )}
                                </label>

                                <label className="full-width">
                                    Handover Notes
                                    <textarea
                                        name="handoverNotes"
                                        value={form.handoverNotes}
                                        onChange={handleChange}
                                        rows="2"
                                        placeholder="Accessories or physical condition"
                                        maxLength="2000"
                                    />

                                    <span className="character-counter">
                                        {form.handoverNotes.length}/2000
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <footer className="modal-footer">
                        <button
                            className="secondary-button"
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancel
                        </button>

                        <button
                            className="primary-button"
                            type="submit"
                            disabled={
                                submitting || devices.length === 0
                            }
                        >
                            {submitting && (
                                <LoaderCircle
                                    className="spin"
                                    size={17}
                                />
                            )}

                            {submitting
                                ? "Creating..."
                                : "Create Service Record"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}

export default ServiceRecordFormModal;