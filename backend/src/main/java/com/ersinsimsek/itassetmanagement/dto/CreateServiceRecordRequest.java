package com.ersinsimsek.itassetmanagement.dto;

import com.ersinsimsek.itassetmanagement.entity.MaintenancePriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateServiceRecordRequest(

        @NotNull(message = "Device id is required")
        Long deviceId,

        @NotBlank(message = "Reported problem is required")
        @Size(max = 2000)
        String reportedProblem,

        @NotNull(message = "Priority is required")
        MaintenancePriority priority,

        @Size(max = 150)
        String technicianName,

        @Size(max = 3000)
        String serviceNotes,

        @NotBlank(message = "Delivered by first name is required")
        @Size(max = 100)
        String deliveredByFirstName,

        @NotBlank(message = "Delivered by last name is required")
        @Size(max = 100)
        String deliveredByLastName,

        @NotBlank(message = "Phone number is required")
        @Size(max = 30)
        String phoneNumber,

        @NotBlank(message = "Department is required")
        @Size(max = 150)
        String department,

        @Size(max = 2000)
        String handoverNotes
) {
}