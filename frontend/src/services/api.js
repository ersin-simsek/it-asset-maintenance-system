const API_BASE_URL = "/api";

async function request(endpoint, options = {}) {
    if (import.meta.env.MODE === "demo") {
        const { demoRequest } = await import("./demo");
        return demoRequest(endpoint, options);
    }
    const headers = { "Content-Type": "application/json", ...options.headers };
    if (options.method && options.method !== "GET") {
        const csrf = await request("/csrf");
        headers[csrf.headerName] = csrf.token;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.redirected && new URL(response.url).pathname === "/login") {
        window.location.assign("/login");
        throw new Error("Sign in to continue.");
    }
    if (response.status === 403) {
        throw new Error("Change denied. Check your account permissions or sign in again.");
    }
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({
            message: "An unexpected error occurred.",
        }));

        const firstFieldError = errorData.fieldErrors
            ? Object.values(errorData.fieldErrors)[0]
            : null;

        throw new Error(
            firstFieldError ||
            errorData.message ||
            "Request failed.",
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// DEVICE API

export function getDevices() {
    return request("/devices");
}

export function getDeviceById(id) {
    return request(`/devices/${id}`);
}

export function createDevice(deviceData) {
    return request("/devices", {
        method: "POST",
        body: JSON.stringify(deviceData),
    });
}

export function updateDevice(id, deviceData) {
    return request(`/devices/${id}`, {
        method: "PUT",
        body: JSON.stringify(deviceData),
    });
}

export function deleteDevice(id) {
    return request(`/devices/${id}`, {
        method: "DELETE",
    });
}

// SERVICE RECORD API

export function getServiceRecords() {
    return request("/service-records");
}

export function getServiceRecordById(id) {
    return request(`/service-records/${id}`);
}

export function getServiceRecordsByDeviceId(deviceId) {
    return request(`/service-records/device/${deviceId}`);
}

export function createServiceRecord(serviceRecordData) {
    return request("/service-records", {
        method: "POST",
        body: JSON.stringify(serviceRecordData),
    });
}

export function updateServiceRecord(id, serviceRecordData) {
    return request(`/service-records/${id}`, {
        method: "PUT",
        body: JSON.stringify(serviceRecordData),
    });
}

export function getServiceRecordHandover(id) {
    return request(`/service-records/${id}/handover`);
}

export function returnDevice(id, returnData) {
    return request(`/service-records/${id}/return`, {
        method: "POST",
        body: JSON.stringify(returnData),
    });
}

export function reopenServiceRecord(id, reopenData) {
    return request(`/service-records/${id}/reopen`, {
        method: "POST",
        body: JSON.stringify(reopenData),
    });
}
// SERVICE PART API

export function getServiceParts(serviceRecordId) {
    return request(`/service-records/${serviceRecordId}/parts`);
}

export function createServicePart(serviceRecordId, partData) {
    return request(`/service-records/${serviceRecordId}/parts`, {
        method: "POST",
        body: JSON.stringify(partData),
    });
}

export function updateServicePart(
    serviceRecordId,
    servicePartId,
    partData,
) {
    return request(
        `/service-records/${serviceRecordId}/parts/${servicePartId}`,
        {
            method: "PUT",
            body: JSON.stringify(partData),
        },
    );
}

export function deleteServicePart(serviceRecordId, servicePartId) {
    return request(
        `/service-records/${serviceRecordId}/parts/${servicePartId}`,
        {
            method: "DELETE",
        },
    );
}