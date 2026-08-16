import { useEffect, useMemo, useState } from "react";
import { Eye, Plus, Search } from "lucide-react";
import DeviceDetailModal from "../components/DeviceDetailModal";
import DeviceFormModal from "../components/DeviceFormModal";
import { createDevice, getDevices } from "../services/api";

function DevicesPage() {
    const [devices, setDevices] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [showDeviceForm, setShowDeviceForm] = useState(false);
    const [selectedDevice, setSelectedDevice] = useState(null);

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

    async function handleCreateDevice(deviceData) {
        try {
            setError("");

            const createdDevice = await createDevice(deviceData);

            setDevices((currentDevices) => [
                createdDevice,
                ...currentDevices,
            ]);

            setShowDeviceForm(false);
        } catch (requestError) {
            setError(requestError.message);
            throw requestError;
        }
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
                    onClick={() => {
                        setError("");
                        setShowDeviceForm(true);
                    }}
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
                                <th>Details</th>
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
                                        <button
                                            type="button"
                                            className="table-action-button"
                                            onClick={() => setSelectedDevice(device)}
                                        >
                                            <Eye size={17} />
                                            View Details
                                        </button>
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
                    onClose={() => setShowDeviceForm(false)}
                    onSubmit={handleCreateDevice}
                />
            )}

            {selectedDevice && (
                <DeviceDetailModal
                    device={selectedDevice}
                    onClose={() => setSelectedDevice(null)}
                />
            )}
        </>
    );
}

export default DevicesPage;