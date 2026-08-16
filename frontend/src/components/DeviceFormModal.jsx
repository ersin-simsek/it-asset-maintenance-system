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

function DeviceFormModal({
                             device = null,
                             onClose,
                             onSubmit,
                         }) {
    const [form, setForm] = useState(() =>
        createInitialForm(device),
    );

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isEditing = Boolean(device);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        const payload = {
            ...form,
            serialNumber: form.serialNumber || null,
            location: form.location || null,
            responsiblePerson: form.responsiblePerson || null,
            purchaseDate: form.purchaseDate || null,
            notes: form.notes || null,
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

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="alert error">{error}</div>
                        )}

                        <div className="form-grid">
                            <label>
                                Inventory Number *
                                <input
                                    name="inventoryNumber"
                                    value={form.inventoryNumber}
                                    onChange={handleChange}
                                    placeholder="e.g. PC-2041"
                                    required
                                />
                            </label>

                            <label>
                                Serial Number
                                <input
                                    name="serialNumber"
                                    value={form.serialNumber}
                                    onChange={handleChange}
                                    placeholder="Manufacturer serial number"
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
                                    name="brand"
                                    value={form.brand}
                                    onChange={handleChange}
                                    placeholder="e.g. Dell"
                                    required
                                />
                            </label>

                            <label>
                                Model *
                                <input
                                    name="model"
                                    value={form.model}
                                    onChange={handleChange}
                                    placeholder="e.g. OptiPlex 7090"
                                    required
                                />
                            </label>

                            <label>
                                Department *
                                <input
                                    name="department"
                                    value={form.department}
                                    onChange={handleChange}
                                    placeholder="e.g. Faculty of Engineering"
                                    required
                                />
                            </label>

                            <label>
                                Location
                                <input
                                    name="location"
                                    value={form.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Computer Laboratory"
                                />
                            </label>

                            <label>
                                Responsible Person
                                <input
                                    name="responsiblePerson"
                                    value={form.responsiblePerson}
                                    onChange={handleChange}
                                    placeholder="Full name"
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
                                />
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
                                <LoaderCircle className="spin" size={17} />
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