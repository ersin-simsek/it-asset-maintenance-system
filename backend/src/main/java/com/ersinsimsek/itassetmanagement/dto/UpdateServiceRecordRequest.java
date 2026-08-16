package com.ersinsimsek.itassetmanagement.dto;

import com.ersinsimsek.itassetmanagement.entity.MaintenanceStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateServiceRecordRequest(

        @Size(max = 3000)
        String diagnosis,

        @Size(max = 3000)
        String actionTaken,

        @Size(max = 150)
        String technicianName,

        @NotNull(message = "Maintenance status is required")
        MaintenanceStatus status,

        @Size(max = 3000)
        String notes
) {
}