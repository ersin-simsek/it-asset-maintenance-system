import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import ServiceRecordFormModal from "../ServiceRecordFormModal";

const devices = [
    {
        id: 1,
        inventoryNumber: "PC-2000",
        brand: "Dell",
        model: "OptiPlex 7090",
        department: "IT Department",
    },
];

describe("ServiceRecordFormModal", () => {
    test("pre-fills the department from the selected device", () => {
        render(
            <ServiceRecordFormModal
                devices={devices}
                onClose={vi.fn()}
                onSubmit={vi.fn()}
            />,
        );

        expect(
            screen.getByLabelText(/Department/i),
        ).toHaveValue("IT Department");
    });

    test("rejects blank required intake fields", async () => {
        const user = userEvent.setup();
        const handleSubmit = vi.fn();

        render(
            <ServiceRecordFormModal
                devices={devices}
                onClose={vi.fn()}
                onSubmit={handleSubmit}
            />,
        );

        await user.type(
            screen.getByLabelText(/Reported Problem/i),
            "   ",
        );

        await user.type(
            screen.getByLabelText(/First Name/i),
            "   ",
        );

        await user.type(
            screen.getByLabelText(/Last Name/i),
            "   ",
        );

        await user.type(
            screen.getByLabelText(/Phone Number/i),
            "   ",
        );

        await user.clear(
            screen.getByLabelText(/Department/i),
        );

        await user.type(
            screen.getByLabelText(/Department/i),
            "   ",
        );

        await user.click(
            screen.getByRole("button", {
                name: "Create Service Record",
            }),
        );

        expect(
            screen.getByText(
                "Please correct the highlighted fields.",
            ),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Reported problem is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("First name is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Last name is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Phone number is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Department is required."),
        ).toBeInTheDocument();

        expect(handleSubmit).not.toHaveBeenCalled();
    });
});