package com.ersinsimsek.itassetmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReopenServiceRecordRequest(

        @NotBlank(message = "Reopen reason is required")
        @Size(
                max = 500,
                message = "Reopen reason must not exceed 500 characters"
        )
        String reason

) {
}
