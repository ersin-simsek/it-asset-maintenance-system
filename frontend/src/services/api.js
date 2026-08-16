const API_BASE_URL = "/api";

async function request(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);

        throw new Error(
            errorBody?.message || `Request failed with status ${response.status}`,
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export function getDevices() {
    return request("/devices");
}

export function createDevice(device) {
    return request("/devices", {
        method: "POST",
        body: JSON.stringify(device),
    });
}

export function getServiceRecords() {
    return request("/service-records");
}