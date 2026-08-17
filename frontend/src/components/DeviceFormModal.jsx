import { useState } from "react";
import { LoaderCircle, X } from "lucide-react";

const emptyForm = {
    inventoryNumber: "",
    serialNumber: "",
    type: "DESKTOP_PC",
    status: "ACTIVE",
    brand: "",
    model: "",
    department: "",
    location: "",
    responsiblePerson: "",
    purchaseDate: "",
    notes: "",
};

function createInitialForm(device) {
    if (!device) {
        return emptyForm;
    }

    return {
        inventoryNumber: device.inventoryNumber || "",
        serialNumber: device.serialNumber || "",
        type: device.type || "DESKTOP_PC",
        status: device.status || "ACTIVE",
        brand: device.brand || "",
        model: device.model || "",
        department: device.department || "",
        location: device.location || "",
        responsiblePerson: device.responsiblePerson || "",
        purchaseDate: device.purchaseDate || "",
        notes: device.notes || "",
    };
}

function requiredFieldError(value, fieldName) {
    return value.trim() ? "" : `${fieldName} is required.`;
}

function optionalText(value) {
    const trimmedValue = value.trim();

    return trimmedValue || null;
}

function DeviceFormModal({
                             device = null,
                             onClose,
                             onSubmit,
                         }) {
    const [form, setForm] = useState(() =>
        createInitialForm(device),
    );
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isEditing = Boolean(device);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));

        setFieldErrors((currentErrors) => ({
            ...currentErrors,
            [name]: "",
        }));
    }

    function validateForm() {
        const validationErrors = {
            inventoryNumber: requiredFieldError(
                form.inventoryNumber,
                "Inventory number",
            ),
            brand: requiredFieldError(form.brand, "Brand"),
            model: requiredFieldError(form.model, "Model"),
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
            inventoryNumber: form.inventoryNumber.trim(),
            serialNumber: optionalText(form.serialNumber),
            type: form.type,
            status: form.status,
            brand: form.brand.trim(),
            model: form.model.trim(),
            department: form.department.trim(),
            location: optionalText(form.location),
            responsiblePerson: optionalText(
                form.responsiblePerson,
            ),
            purchaseDate: form.purchaseDate || null,
            notes: optionalText(form.notes),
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
                        <p className="eyebrow">
                            {isEditing ? "EDIT ASSET" : "NEW ASSET"}
                        </p>

                        <h2>
                            {isEditing ? "Edit Device" : "Add Device"}
                        </h2>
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

                        <div className="form-grid">
                            <label>
                                Inventory Number *
                                <input
                                    className={
                                        fieldErrors.inventoryNumber
                                            ? "input-error"
                                            : ""
                                    }
                                    name="inventoryNumber"
                                    value={form.inventoryNumber}
                                    onChange={handleChange}
                                    placeholder="e.g. PC-2041"
                                    maxLength="50"
                                />

                                {fieldErrors.inventoryNumber && (
                                    <span className="field-error-message">
                                        {fieldErrors.inventoryNumber}
                                    </span>
                                )}
                            </label>

                            <label>
                                Serial Number
                                <input
                                    name="serialNumber"
                                    value={form.serialNumber}
                                    onChange={handleChange}
                                    placeholder="Manufacturer serial number"
                                    maxLength="100"
                                />
                            </label>

                            <label>
                                Device Type *
                                <select
                                    name="type"
                                    value={form.type}
                                    onChange={handleChange}
                                >
                                    <option value="DESKTOP_PC">
                                        Desktop PC
                                    </option>
                                    <option value="LAPTOP">Laptop</option>
                                    <option value="MONITOR">Monitor</option>
                                    <option value="PRINTER">Printer</option>
                                    <option value="NETWORK_DEVICE">
                                        Network Device
                                    </option>
                                    <option value="SERVER">Server</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </label>

                            <label>
                                Status *
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    disabled={isEditing}
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="FAULTY">Faulty</option>
                                    <option value="UNDER_MAINTENANCE">
                                        Under Maintenance
                                    </option>
                                    <option value="REPAIRED">Repaired</option>
                                    <option value="OUT_OF_SERVICE">
                                        Out of Service
                                    </option>
                                </select>

                                {isEditing && (
                                    <span className="field-help">
                                        Status is controlled by the maintenance workflow.
                                    </span>
                                )}
                            </label>

                            <label>
                                Brand *
                                <input
                                    className={
                                        fieldErrors.brand
                                            ? "input-error"
                                            : ""
                                    }
                                    name="brand"
                                    value={form.brand}
                                    onChange={handleChange}
                                    placeholder="e.g. Dell"
                                    maxLength="100"
                                />

                                {fieldErrors.brand && (
                                    <span className="field-error-message">
                                        {fieldErrors.brand}
                                    </span>
                                )}
                            </label>

                            <label>
                                Model *
                                <input
                                    className={
                                        fieldErrors.model
                                            ? "input-error"
                                            : ""
                                    }
                                    name="model"
                                    value={form.model}
                                    onChange={handleChange}
                                    placeholder="e.g. OptiPlex 7090"
                                    maxLength="100"
                                />

                                {fieldErrors.model && (
                                    <span className="field-error-message">
                                        {fieldErrors.model}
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
                                    placeholder="e.g. Faculty of Engineering"
                                    maxLength="150"
                                />

                                {fieldErrors.department && (
                                    <span className="field-error-message">
                                        {fieldErrors.department}
                                    </span>
                                )}
                            </label>

                            <label>
                                Location
                                <input
                                    name="location"
                                    value={form.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Computer Laboratory"
                                    maxLength="150"
                                />
                            </label>

                            <label>
                                Responsible Person
                                <input
                                    name="responsiblePerson"
                                    value={form.responsiblePerson}
                                    onChange={handleChange}
                                    placeholder="Full name"
                                    maxLength="150"
                                />
                            </label>

                            <label>
                                Purchase Date
                                <input
                                    name="purchaseDate"
                                    type="date"
                                    value={form.purchaseDate}
                                    onChange={handleChange}
                                />
                            </label>

                            <label className="full-width">
                                Notes
                                <textarea
                                    name="notes"
                                    value={form.notes}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Additional information about the device"
                                    maxLength="1000"
                                />

                                <span className="character-counter">
                                    {form.notes.length}/1000
                                </span>
                            </label>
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
                            disabled={submitting}
                        >
                            {submitting && (
                                <LoaderCircle
                                    className="spin"
                                    size={17}
                                />
                            )}

                            {submitting
                                ? "Saving..."
                                : isEditing
                                    ? "Update Device"
                                    : "Save Device"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}

export default DeviceFormModal;