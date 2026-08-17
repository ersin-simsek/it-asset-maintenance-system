import { render, screen } from "@testing-library/react";
import {
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from "vitest";
import ServicePartsSection from "../ServicePartsSection";
import { getServiceParts } from "../../services/api";

vi.mock("../../services/api", () => ({
    getServiceParts: vi.fn(),
    createServicePart: vi.fn(),
    updateServicePart: vi.fn(),
    deleteServicePart: vi.fn(),
}));

const serviceParts = [
    {
        id: 1,
        partName: "Power Supply Unit",
        quantity: 2,
        unitCost: 1250,
        totalCost: 2500,
        description: "Replacement power supplies",
    },
];

describe("ServicePartsSection", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getServiceParts.mockResolvedValue(serviceParts);
    });

    test("shows parts and calculates the displayed total", async () => {
        render(
            <ServicePartsSection
                serviceRecordId={4}
                readOnly={false}
            />,
        );

        expect(
            await screen.findByText("Power Supply Unit"),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Replacement power supplies"),
        ).toBeInTheDocument();

        expect(
            screen.getAllByText("TRY 2,500.00"),
        ).toHaveLength(2);
    });

    test("hides modification controls for returned records", async () => {
        render(
            <ServicePartsSection
                serviceRecordId={4}
                readOnly
            />,
        );

        await screen.findByText("Power Supply Unit");

        expect(
            screen.queryByRole("button", {
                name: "Add Part",
            }),
        ).not.toBeInTheDocument();

        expect(
            screen.queryByLabelText(
                "Edit Power Supply Unit",
            ),
        ).not.toBeInTheDocument();

        expect(
            screen.queryByLabelText(
                "Delete Power Supply Unit",
            ),
        ).not.toBeInTheDocument();
    });
});