import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import DeviceFormModal from "../DeviceFormModal";

describe("DeviceFormModal", () => {
    test("shows field errors for blank required values", async () => {
        const user = userEvent.setup();
        const handleSubmit = vi.fn();

        render(
            <DeviceFormModal
                onClose={vi.fn()}
                onSubmit={handleSubmit}
            />,
        );

        await user.type(
            screen.getByLabelText(/Inventory Number/i),
            "   ",
        );

        await user.type(
            screen.getByLabelText(/Brand/i),
            "   ",
        );

        await user.type(
            screen.getByLabelText(/Model/i),
            "   ",
        );

        await user.type(
            screen.getByLabelText(/Department/i),
            "   ",
        );

        await user.click(
            screen.getByRole("button", {
                name: "Save Device",
            }),
        );

        expect(
            screen.getByText(
                "Please correct the highlighted fields.",
            ),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Inventory number is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Brand is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Model is required."),
        ).toBeInTheDocument();

        expect(
            screen.getByText("Department is required."),
        ).toBeInTheDocument();

        expect(handleSubmit).not.toHaveBeenCalled();
    });
});