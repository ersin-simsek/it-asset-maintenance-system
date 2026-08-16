package com.ersinsimsek.itassetmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReturnDeviceRequest(

        @NotBlank(message = "Returned to is required")
        @Size(max = 200)
        String returnedTo,

        @Size(max = 2000)
        String returnNotes
) {
}