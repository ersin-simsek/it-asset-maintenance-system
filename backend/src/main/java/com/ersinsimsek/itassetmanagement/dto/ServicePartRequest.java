package com.ersinsimsek.itassetmanagement.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ServicePartRequest(

        @NotBlank(message = "Part name is required")
        @Size(
                max = 200,
                message = "Part name must not exceed 200 characters"
        )
        String partName,

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        Integer quantity,

        @NotNull(message = "Unit cost is required")
        @DecimalMin(
                value = "0.00",
                inclusive = true,
                message = "Unit cost must be 0 or greater"
        )
        @Digits(
                integer = 10,
                fraction = 2,
                message = "Unit cost must have up to 10 digits and 2 decimals"
        )
        BigDecimal unitCost,

        @Size(
                max = 1000,
                message = "Description must not exceed 1000 characters"
        )
        String description
) {
}