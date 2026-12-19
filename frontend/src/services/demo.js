// Session-only fixtures. No network requests or browser storage.
const assets = [
    ["LAPTOP", "Lenovo", "ThinkPad T14", "Finance", "UNDER_MAINTENANCE"],
    ["PRINTER", "HP", "LaserJet Pro", "Library", "UNDER_MAINTENANCE"],
    ["DESKTOP_PC", "Dell", "OptiPlex 7010", "Engineering", "REPAIRED"],
    ["MONITOR", "LG", "24MP400", "Library", "ACTIVE"],
    ["NETWORK_DEVICE", "Cisco", "Catalyst 9200", "IT", "ACTIVE"],
    ["SERVER", "Dell", "PowerEdge T350", "IT", "ACTIVE"],
    ["LAPTOP", "ASUS", "Zenbook 14", "Engineering", "ACTIVE"],
    ["MONITOR", "Samsung", "ViewFinity S6", "Finance", "FAULTY"],
];
const devices = assets.map(([type, brand, model, department, status], index) => ({
    id: index + 1, inventoryNumber: "IT-100" + (index + 1), type, brand, model,
    serialNumber: "DEMO-" + (100 + index), department, status,
    location: "Room " + (101 + index), responsiblePerson: "Demo Staff " + (index + 1),
}));
const date = (days = 0) => new Date(Date.now() - days * 86400000).toISOString();
const records = [
    ["IN_PROGRESS", "Battery drains within 30 minutes", "HIGH"],
    ["WAITING_FOR_PART", "Paper jams in tray 2", "MEDIUM"],
    ["COMPLETED", "Computer will not start", "HIGH"],
    ["RETURNED", "Display flickers", "LOW"],
].map(([status, reportedProblem, priority], i) => ({
    id: 104 - i, device: devices[i], status, reportedProblem, priority,
    technicianName: i % 2 ? "Alex" : "Sam", openedAt: date(i * 2 + 1),
    diagnosis: ["Worn battery", "Roller wear", "Failed power supply", "Loose cable"][i],
    actionTaken: ["Testing replacement", "Ordered rollers", "Replaced PSU", "Reseated cable"][i],
    completedAt: i > 1 ? date(i) : null,
}));
const handovers = new Map(records.map(r => [r.id, {
    deliveredByFirstName: "Demo", deliveredByLastName: "Staff", deliveryDate: r.openedAt,
    department: r.device.department, returnedTo: r.id === 101 ? "Demo Staff" : null,
    returnDate: r.id === 101 ? date(2) : null,
}]));
const parts = new Map([[102, [{ id: 1, partName: "450 W PSU", quantity: 1, unitCost: 1450, totalCost: 1450 }]]]);
let nextId = 105;

function find(items, id) {
    const item = items.find(x => x.id === Number(id));
    if (!item) throw new Error("Record not found.");
    return item;
}

function edit(items, id, method, data) {
    if (method === "POST") {
        const item = { ...data, id: nextId++ };
        items.unshift(item);
        return item;
    }
    if (!id) return items;
    const item = find(items, id);
    if (method === "DELETE") {
        items.splice(items.indexOf(item), 1);
        return null;
    }
    if (method === "PUT") Object.assign(item, data);
    return item;
}

function handle(endpoint, { method = "GET", body } = {}) {
    const [, resource, id, action, partId] = endpoint.split("/");
    const data = body ? JSON.parse(body) : {};
    if (resource === "devices") {
        if (method === "DELETE" && records.some(r => r.device.id === Number(id)))
            throw new Error("This device has a maintenance history.");
        if (data.inventoryNumber && devices.some(d =>
            d.id !== Number(id) && d.inventoryNumber === data.inventoryNumber))
            throw new Error("Inventory number already exists.");
        return edit(devices, id, method, data);
    }
    if (resource !== "service-records") throw new Error("Unknown demo resource.");
    if (id === "device") return records.filter(r => r.device.id === Number(action));
    if (!id && method === "GET") return records;
    const record = id ? find(records, id) : null;
    if (action === "parts") {
        if (!parts.has(record.id)) parts.set(record.id, []);
        if (body) data.totalCost = Number(data.unitCost) * Number(data.quantity);
        return edit(parts.get(record.id), partId, method, data);
    }
    if (action === "handover") return handovers.get(record.id);
    if (method === "GET") return record;
    const device = record ? record.device : find(devices, data.deviceId);
    if ((!record || action === "reopen") && records.some(r =>
        r.device.id === device.id && r.status !== "RETURNED"))
        throw new Error("Device already has an open service record.");
    if (!record) {
        device.status = "UNDER_MAINTENANCE";
        const created = edit(records, null, "POST", {
            ...data, device, status: "RECEIVED", openedAt: date(),
        });
        handovers.set(created.id, { ...data, deliveryDate: created.openedAt });
        return created;
    }
    const handover = handovers.get(record.id);
    if (action === "return") {
        Object.assign(handover, data, { returnDate: date() });
        record.status = "RETURNED";
    } else if (action === "reopen") {
        Object.assign(handover, { returnedTo: null, returnDate: null, returnNotes: null });
        record.status = "COMPLETED";
        record.notes = [record.notes, data.reason].filter(Boolean).join("\n");
    } else {
        Object.assign(record, data);
        record.completedAt = record.status === "COMPLETED" ? date() : null;
    }
    device.status = record.status === "RETURNED" ? "ACTIVE"
        : record.status === "COMPLETED" ? "REPAIRED" : "UNDER_MAINTENANCE";
    return record;
}

export function demoRequest(endpoint, options) {
    return structuredClone(handle(endpoint, options));
}
