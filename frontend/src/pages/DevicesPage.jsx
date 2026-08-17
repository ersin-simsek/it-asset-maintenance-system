import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    Pencil,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import DeleteDeviceModal from "../components/DeleteDeviceModal";
import DeviceDetailModal from "../components/DeviceDetailModal";
import DeviceFormModal from "../components/DeviceFormModal";
import {
    createDevice,
    getDevices,
    updateDevice,
} from "../services/api";

function DevicesPage() {
    const [devices, setDevices] = useState([]);
    const [search, setSearch] = useState("");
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

    const filteredDevices = useMemo(() => {
        const query = search.toLowerCase().trim();

        if (!query) {
            return devices;
        }

        return devices.filter((device) =>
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
            ),
        );
    }, [devices, search]);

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
            {filteredDevices.length} device(s)
          </span>
                </div>

                {loading ? (
                    <p className="empty-state">Loading devices...</p>
                ) : filteredDevices.length === 0 ? (
                    <p className="empty-state">
                        No matching devices found.
                    </p>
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

                                    <td>
                                        {device.type
                                            ? device.type.replaceAll("_", " ")
                                            : "-"}
                                    </td>

                                    <td>{device.department || "-"}</td>
                                    <td>{device.serialNumber || "—"}</td>

                                    <td>
                      <span
                          className={`status-badge ${device.status?.toLowerCase()}`}
                      >
                        {device.status
                            ? device.status.replaceAll("_", " ")
                            : "-"}
                      </span>
                                    </td>

                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="table-action-button"
                                                onClick={() => setSelectedDevice(device)}
                                            >
                                                <Eye size={17} />
                                                View
                                            </button>

                                            <button
                                                type="button"
                                                className="table-action-button"
                                                onClick={() => openEditForm(device)}
                                            >
                                                <Pencil size={16} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="table-action-button delete-action-button"
                                                onClick={() => setDeletingDevice(device)}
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