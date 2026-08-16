import { useEffect, useMemo, useState } from "react";
import { Search, Wrench } from "lucide-react";
import { getServiceRecords } from "../services/api";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
});

function ServiceRecordsPage() {
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getServiceRecords()
            .then(setRecords)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const filteredRecords = useMemo(() => {
        const query = search.toLowerCase().trim();

        if (!query) {
            return records;
        }

        return records.filter((record) =>
            [
                record.device.inventoryNumber,
                record.device.brand,
                record.device.model,
                record.reportedProblem,
                record.technicianName,
                record.priority,
                record.status,
            ].some((value) => value?.toLowerCase().includes(query)),
        );
    }, [records, search]);

    return (
        <>
            <section className="page-heading">
                <div>
                    <p className="eyebrow">MAINTENANCE</p>
                    <h1>Service Records</h1>
                    <p>Track active repairs, completed work and device returns.</p>
                </div>
            </section>

            {error && <div className="alert error">{error}</div>}

            <section className="panel">
                <div className="toolbar">
                    <div className="search-field">
                        <Search size={19} />

                        <input
                            type="search"
                            placeholder="Search device, problem, technician or status"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <span className="result-count">
            {filteredRecords.length} record(s)
          </span>
                </div>

                {loading ? (
                    <p className="empty-state">Loading service records...</p>
                ) : filteredRecords.length === 0 ? (
                    <div className="empty-state">
                        <Wrench size={28} />
                        <p>No matching service records found.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                            <tr>
                                <th>Service ID</th>
                                <th>Device</th>
                                <th>Reported Problem</th>
                                <th>Technician</th>
                                <th>Priority</th>
                                <th>Opened</th>
                                <th>Status</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredRecords.map((record) => (
                                <tr key={record.id}>
                                    <td className="inventory-number">
                                        SR-{String(record.id).padStart(4, "0")}
                                    </td>

                                    <td>
                                        <strong>{record.device.inventoryNumber}</strong>
                                        <span className="table-subtitle">
                        {record.device.brand} {record.device.model}
                      </span>
                                    </td>

                                    <td className="problem-cell">
                                        {record.reportedProblem}
                                    </td>

                                    <td>{record.technicianName || "Unassigned"}</td>

                                    <td>
                      <span
                          className={`priority-badge ${record.priority.toLowerCase()}`}
                      >
                        {record.priority}
                      </span>
                                    </td>

                                    <td>
                                        {dateFormatter.format(new Date(record.openedAt))}
                                    </td>

                                    <td>
                      <span
                          className={`status-badge ${record.status.toLowerCase()}`}
                      >
                        {record.status.replaceAll("_", " ")}
                      </span>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );
}

export default ServiceRecordsPage;