import { useEffect, useMemo, useState } from "react";
import {
    Package,
    Pencil,
    Plus,
    Trash2,
    X,
} from "lucide-react";
import {
    createServicePart,
    deleteServicePart,
    getServiceParts,
    updateServicePart,
} from "../services/api";

const emptyForm = {
    partName: "",
    quantity: "1",
    unitCost: "",
    description: "",
};

function formatMoney(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "TRY",
    }).format(Number(value || 0));
}

function ServicePartsSection({ serviceRecordId, readOnly }) {
    const [parts, setParts] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingPart, setEditingPart] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingPartId, setDeletingPartId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadParts() {
            try {
                setLoading(true);
                setError("");

                const data = await getServiceParts(serviceRecordId);
                setParts(data);
            } catch (requestError) {
                setError(requestError.message);
            } finally {
                setLoading(false);
            }
        }

        loadParts();
    }, [serviceRecordId]);

    const totalPartsCost = useMemo(
        () =>
            parts.reduce(
                (total, part) =>
                    total + Number(part.totalCost || 0),
                0,
            ),
        [parts],
    );

    function openCreateForm() {
        setEditingPart(null);
        setFormData(emptyForm);
        setError("");
        setShowForm(true);
    }

    function openEditForm(part) {
        setEditingPart(part);
        setFormData({
            partName: part.partName,
            quantity: String(part.quantity),
            unitCost: String(part.unitCost),
            description: part.description || "",
        });
        setError("");
        setShowForm(true);
    }

    function closeForm() {
        if (saving) {
            return;
        }

        setShowForm(false);
        setEditingPart(null);
        setFormData(emptyForm);
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((currentData) => ({
            ...currentData,
            [name]: value,
        }));
    }

    async function handleSave() {
        setError("");

        if (!formData.partName.trim()) {
            setError("Part name is required.");
            return;
        }

        const quantity = Number(formData.quantity);
        const unitCost = Number(formData.unitCost);

        if (!Number.isInteger(quantity) || quantity < 1) {
            setError("Quantity must be a whole number of at least 1.");
            return;
        }

        if (
            formData.unitCost === "" ||
            !Number.isFinite(unitCost) ||
            unitCost < 0
        ) {
            setError("Unit cost must be 0 or greater.");
            return;
        }

        const requestData = {
            partName: formData.partName.trim(),
            quantity,
            unitCost,
            description: formData.description.trim(),
        };

        try {
            setSaving(true);

            if (editingPart) {
                const updatedPart = await updateServicePart(
                    serviceRecordId,
                    editingPart.id,
                    requestData,
                );

                setParts((currentParts) =>
                    currentParts.map((part) =>
                        part.id === updatedPart.id
                            ? updatedPart
                            : part,
                    ),
                );
            } else {
                const createdPart = await createServicePart(
                    serviceRecordId,
                    requestData,
                );

                setParts((currentParts) => [
                    ...currentParts,
                    createdPart,
                ]);
            }

            setShowForm(false);
            setEditingPart(null);
            setFormData(emptyForm);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(part) {
        const confirmed = window.confirm(
            `Are you sure you want to remove "${part.partName}" from this service record?`,
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingPartId(part.id);
            setError("");

            await deleteServicePart(serviceRecordId, part.id);

            setParts((currentParts) =>
                currentParts.filter(
                    (currentPart) => currentPart.id !== part.id,
                ),
            );
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setDeletingPartId(null);
        }
    }

    return (
        <>
            <div className="form-section service-parts-section">
                <div className="service-parts-heading">
                    <div>
                        <h3>Parts and Materials</h3>
                        <p>
                            Components used or replaced during maintenance
                        </p>
                    </div>

                    {!readOnly && (
                        <button
                            type="button"
                            className="table-action-button"
                            onClick={openCreateForm}
                        >
                            <Plus size={17} />
                            Add Part
                        </button>
                    )}
                </div>

                {error && !showForm && (
                    <div className="form-error">{error}</div>
                )}

                {loading ? (
                    <p className="muted-text">Loading parts...</p>
                ) : parts.length === 0 ? (
                    <div className="service-parts-empty">
                        <Package size={32} />
                        <strong>No parts recorded</strong>
                        <p>
                            Add components used during this maintenance operation.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="service-parts-table-wrapper">
                            <table className="service-parts-table">
                                <thead>
                                <tr>
                                    <th>Part</th>
                                    <th>Quantity</th>
                                    <th>Unit Cost</th>
                                    <th>Total</th>
                                    {!readOnly && <th>Actions</th>}
                                </tr>
                                </thead>

                                <tbody>
                                {parts.map((part) => (
                                    <tr key={part.id}>
                                        <td>
                                            <strong>{part.partName}</strong>

                                            {part.description && (
                                                <span className="table-subtitle">
                                                    {part.description}
                                                </span>
                                            )}
                                        </td>

                                        <td>{part.quantity}</td>
                                        <td>{formatMoney(part.unitCost)}</td>

                                        <td>
                                            <strong>
                                                {formatMoney(part.totalCost)}
                                            </strong>
                                        </td>

                                        {!readOnly && (
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-button service-part-action"
                                                        onClick={() =>
                                                            openEditForm(part)
                                                        }
                                                        aria-label={`Edit ${part.partName}`}
                                                    >
                                                        <Pencil size={15} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="icon-button service-part-action delete-service-part"
                                                        onClick={() =>
                                                            handleDelete(part)
                                                        }
                                                        disabled={
                                                            deletingPartId ===
                                                            part.id
                                                        }
                                                        aria-label={`Delete ${part.partName}`}
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="service-parts-total">
                            <span>Total Parts Cost</span>
                            <strong>{formatMoney(totalPartsCost)}</strong>
                        </div>
                    </>
                )}
            </div>

            {showForm && (
                <div
                    className="modal-overlay service-part-form-overlay"
                    onMouseDown={closeForm}
                >
                    <div
                        className="modal-card service-part-form-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <p className="eyebrow">
                                    SERVICE RECORD #{serviceRecordId}
                                </p>

                                <h2>
                                    {editingPart
                                        ? "Edit Part"
                                        : "Add Part"}
                                </h2>
                            </div>

                            <button
                                type="button"
                                className="icon-button"
                                onClick={closeForm}
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="form-grid">
                                <label className="form-field-full">
                                    Part Name
                                    <input
                                        type="text"
                                        name="partName"
                                        value={formData.partName}
                                        onChange={handleChange}
                                        placeholder="Example: SSD 500 GB"
                                        maxLength="200"
                                    />
                                </label>

                                <label>
                                    Quantity
                                    <input
                                        type="number"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        min="1"
                                        step="1"
                                    />
                                </label>

                                <label>
                                    Unit Cost (TRY)
                                    <input
                                        type="number"
                                        name="unitCost"
                                        value={formData.unitCost}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                    />
                                </label>

                                <label className="form-field-full">
                                    Description
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Optional part details"
                                        rows="3"
                                        maxLength="1000"
                                    />
                                </label>
                            </div>

                            {error && (
                                <div className="form-error">{error}</div>
                            )}
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="primary-button"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingPart
                                        ? "Save Changes"
                                        : "Add Part"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default ServicePartsSection;