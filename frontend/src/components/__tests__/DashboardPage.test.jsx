import { render, screen } from "@testing-library/react";
import {
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from "vitest";
import DashboardPage from "../../pages/DashboardPage";
import {
    getDevices,
    getServiceRecords,
} from "../../services/api";

vi.mock("../../services/api", () => ({
    getDevices: vi.fn(),
    getServiceRecords: vi.fn(),
}));

const devices = [
    {
        id: 1,
        inventoryNumber: "PC-100",
        brand: "Dell",
        model: "OptiPlex",
        department: "IT",
        status: "ACTIVE",
    },
    {
        id: 2,
        inventoryNumber: "PC-101",
        brand: "HP",
        model: "ProDesk",
        department: "Engineering",
        status: "UNDER_MAINTENANCE",
    },
    {
        id: 3,
        inventoryNumber: "PC-102",
        brand: "Lenovo",
        model: "ThinkCentre",
        department: "Law",
        status: "REPAIRED",
    },
];

const serviceRecords = [
    {
        id: 1,
        device: devices[1],
        priority: "HIGH",
        status: "IN_PROGRESS",
        openedAt: "2026-08-17T10:00:00",
    },
    {
        id: 2,
        device: devices[0],
        priority: "MEDIUM",
        status: "RETURNED",
        openedAt: "2026-08-17T11:00:00",
    },
];

function getStatCard(label) {
    const labelElement = screen
        .getAllByText(label)
        .find((element) => element.closest(".stat-card"));

    return labelElement.closest(".stat-card");
}

describe("DashboardPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getDevices.mockResolvedValue(devices);
        getServiceRecords.mockResolvedValue(serviceRecords);
    });

    test("shows device and maintenance statistics", async () => {
        render(<DashboardPage />);

        await screen.findByText("PC-102");

        expect(getStatCard("Total Devices"))
            .toHaveTextContent("3");

        expect(getStatCard("Active"))
            .toHaveTextContent("1");

        expect(getStatCard("Under Maintenance"))
            .toHaveTextContent("1");

        expect(getStatCard("Repaired"))
            .toHaveTextContent("1");

        expect(getStatCard("Total Records"))
            .toHaveTextContent("2");

        expect(getStatCard("In Progress"))
            .toHaveTextContent("1");

        expect(getStatCard("Returned"))
            .toHaveTextContent("1");

        expect(getStatCard("High Priority"))
            .toHaveTextContent("1");
    });
});