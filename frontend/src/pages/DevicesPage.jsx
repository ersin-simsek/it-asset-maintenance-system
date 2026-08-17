import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    Pencil,
    Plus,
    Search,
    SlidersHorizontal,
    Trash2,
    X,
} from "lucide-react";
import DeleteDeviceModal from "../components/DeleteDeviceModal";
import DeviceDetailModal from "../components/DeviceDetailModal";
import DeviceFormModal from "../components/DeviceFormModal";
import {
    createDevice,
    getDevices,
    updateDevice,
} from "../services/api";

function formatOption(value) {
    return value
        ? value
            .toLowerCase()
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ")
        : "-";
}

function compareText(firstValue, secondValue) {
    return String(firstValue || "").localeCompare(
        String(secondValue || ""),
        "en",
        {
            numeric: true,
            sensitivity: "base",
        },
    );
}

function DevicesPage() {
    const [devices, setDevices] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [departmentFilter, setDepartmentFilter] = useState("ALL");
    const [sortOption, setSortOption] = useState("NEWEST");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [showDeviceForm, setShowDeviceForm] = useState(false);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [editingDevice, setEditingDevice] = useState(null);
    const [deletingDevice, setDeletingDevice] = useState(null);

    useEffect(() => {
        getDevices()
            .then(setDevices)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const statusOptions = useMemo(
        () =>
            [...new Set(devices.map((device) => device.status).filter(Boolean))]
                .sort(compareText),
        [devices],
    );

    const typeOptions = useMemo(
        () =>
            [...new Set(devices.map((device) => device.type).filter(Boolean))]
                .sort(compareText),
        [devices],
    );

    const departmentOptions = useMemo(
        () =>
            [
                ...new Set(
                    devices
                        .map((device) => device.department)
                        .filter(Boolean),
                ),
            ].sort(compareText),
        [devices],
    );

    const filteredDevices = useMemo(() => {
        const query = search.toLowerCase().trim();

        const matchingDevices = devices.filter((device) => {
            const matchesSearch =
                !query ||
                [
                    device.inventoryNumber,
                    device.serialNumber,
                    device.brand,
                    device.model,
                    device.department,
                    device.location,
                    device.responsiblePerson,
                    device.type,
                    device.status,
                ].some((value) =>
                    String(value || "")
                        .toLowerCase()
                        .includes(query),
                );

            const matchesStatus =
                statusFilter === "ALL" || device.status === statusFilter;

            const matchesType =
                typeFilter === "ALL" || device.type === typeFilter;

            const matchesDepartment =
                departmentFilter === "ALL" ||
                device.department === departmentFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesType &&
                matchesDepartment
            );
        });

        return [...matchingDevices].sort((firstDevice, secondDevice) => {
            switch (sortOption) {
                case "OLDEST":
                    return firstDevice.id - secondDevice.id;
                case "INVENTORY_ASC":
                    return compareText(
                        firstDevice.inventoryNumber,
                        secondDevice.inventoryNumber,
                    );
                case "INVENTORY_DESC":
                    return compareText(
                        secondDevice.inventoryNumber,
                        firstDevice.inventoryNumber,
                    );
                case "BRAND_ASC":
                    return (
                        compareText(firstDevice.brand, secondDevice.brand) ||
                        compareText(firstDevice.model, secondDevice.model)
                    );
                case "BRAND_DESC":
                    return (
                        compareText(secondDevice.brand, firstDevice.brand) ||
                        compareText(secondDevice.model, firstDevice.model)
                    );
                case "NEWEST":
                default:
                    return secondDevice.id - firstDevice.id;
            }
        });
    }, [
        devices,
        search,
        statusFilter,
        typeFilter,
        departmentFilter,
        sortOption,
    ]);

    const hasActiveFilters =
        search.trim() !== "" ||
        statusFilter !== "ALL" ||
        typeFilter !== "ALL" ||
        departmentFilter !== "ALL" ||
        sortOption !== "NEWEST";

    function clearFilters() {
        setSearch("");
        setStatusFilter("ALL");
        setTypeFilter("ALL");
        setDepartmentFilter("ALL");
        setSortOption("NEWEST");
    }

    function openCreateForm() {
        setError("");
        setEditingDevice(null);
        setShowDeviceForm(true);
    }

    function openEditForm(device) {
        setError("");
        setEditingDevice(device);
        setShowDeviceForm(true);
    }

    function closeDeviceForm() {
        setShowDeviceForm(false);
        setEditingDevice(null);
    }

    async function handleSaveDevice(deviceData) {
        try {
            setError("");

            if (editingDevice) {
                const updatedDevice = await updateDevice(
                    editingDevice.id,
                    deviceData,
                );

                setDevices((currentDevices) =>
                    currentDevices.map((device) =>
                        device.id === updatedDevice.id
                            ? updatedDevice
                            : device,
                    ),
                );
            } else {
                const createdDevice = await createDevice(deviceData);

                setDevices((currentDevices) => [
                    createdDevice,
                    ...currentDevices,
                ]);
            }

            closeDeviceForm();
        } catch (requestError) {
            setError(requestError.message);
            throw requestError;
        }
    }

    function handleDeviceDeleted(deletedDeviceId) {
        setDevices((currentDevices) =>
            currentDevices.filter(
                (device) => device.id !== deletedDeviceId,
            ),
        );

        setDeletingDevice(null);
    }

    return (
        <>
            <section className="page-heading heading-with-action">
                <div>
                    <p className="eyebrow">ASSET MANAGEMENT</p>
                    <h1>Devices</h1>
                    <p>Manage and monitor all registered IT assets.</p>
                </div>

                <button
                    className="primary-button"
                    type="button"
                    onClick={openCreateForm}
                >
                    <Plus size={18} />
                    Add Device
                </button>
            </section>

            {error && <div className="alert error">{error}</div>}

            <section className="panel">
                <div className="toolbar">
                    <div className="search-field">
                        <Search size={19} />

                        <input
                            type="search"
                            placeholder="Search inventory, brand, model or department"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <span className="result-count">
                        Showing {filteredDevices.length} of {devices.length} device(s)
                    </span>
                </div>

                <div className="device-filter-bar">
                    <div className="filter-bar-title">
                        <SlidersHorizontal size={18} />
                        <span>Filters</span>
                    </div>

                    <label className="filter-field">
                        <span>Status</span>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All statuses</option>

                            {statusOptions.map((status) => (
                                <option value={status} key={status}>
                                    {formatOption(status)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Device Type</span>

                        <select
                            value={typeFilter}
                            onChange={(event) =>
                                setTypeFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All types</option>

                            {typeOptions.map((type) => (
                                <option value={type} key={type}>
                                    {formatOption(type)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Department</span>

                        <select
                            value={departmentFilter}
                            onChange={(event) =>
                                setDepartmentFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All departments</option>

                            {departmentOptions.map((department) => (
                                <option value={department} key={department}>
                                    {department}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Sort By</span>

                        <select
                            value={sortOption}
                            onChange={(event) =>
                                setSortOption(event.target.value)
                            }
                        >
                            <option value="NEWEST">Newest first</option>
                            <option value="OLDEST">Oldest first</option>
                            <option value="INVENTORY_ASC">
                                Inventory No. A–Z
                            </option>
                            <option value="INVENTORY_DESC">
                                Inventory No. Z–A
                            </option>
                            <option value="BRAND_ASC">Brand A–Z</option>
                            <option value="BRAND_DESC">Brand Z–A</option>
                        </select>
                    </label>

                    <button
                        type="button"
                        className="clear-filter-button"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                    >
                        <X size={16} />
                        Clear
                    </button>
                </div>

                {loading ? (
                    <p className="empty-state">Loading devices...</p>
                ) : filteredDevices.length === 0 ? (
                    <div className="empty-state">
                        <p>No matching devices found.</p>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="empty-state-action"
                                onClick={clearFilters}
                            >
                                Clear all filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                            <tr>
                                <th>Inventory No.</th>
                                <th>Device</th>
                                <th>Type</th>
                                <th>Department</th>
                                <th>Serial Number</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredDevices.map((device) => (
                                <tr key={device.id}>
                                    <td className="inventory-number">
                                        {device.inventoryNumber}
                                    </td>

                                    <td>
                                        <strong>{device.brand}</strong>

                                        <span className="table-subtitle">
                                            {device.model}
                                        </span>
                                    </td>

                                    <td>{formatOption(device.type)}</td>

                                    <td>{device.department || "-"}</td>
                                    <td>{device.serialNumber || "—"}</td>

                                    <td>
                                        <span
                                            className={`status-badge ${device.status?.toLowerCase()}`}
                                        >
                                            {formatOption(device.status)}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="table-action-button"
                                                onClick={() =>
                                                    setSelectedDevice(device)
                                                }
                                            >
                                                <Eye size={17} />
                                                View
                                            </button>

                                            <button
                                                type="button"
                                                className="table-action-button"
                                                onClick={() =>
                                                    openEditForm(device)
                                                }
                                            >
                                                <Pencil size={16} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="table-action-button delete-action-button"
                                                onClick={() =>
                                                    setDeletingDevice(device)
                                                }
                                            >
                                                <Trash2 size={16} />
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {showDeviceForm && (
                <DeviceFormModal
                    key={editingDevice ? editingDevice.id : "new-device"}
                    device={editingDevice}
                    onClose={closeDeviceForm}
                    onSubmit={handleSaveDevice}
                />
            )}

            {selectedDevice && (
                <DeviceDetailModal
                    device={selectedDevice}
                    onClose={() => setSelectedDevice(null)}
                />
            )}

            {deletingDevice && (
                <DeleteDeviceModal
                    device={deletingDevice}
                    onClose={() => setDeletingDevice(null)}
                    onDeleted={handleDeviceDeleted}
                />
            )}
        </>
    );
}

export default DevicesPage;