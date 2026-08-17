package com.ersinsimsek.itassetmanagement.controller;

import com.ersinsimsek.itassetmanagement.dto.CreateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReopenServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReturnDeviceRequest;
import com.ersinsimsek.itassetmanagement.dto.UpdateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.Handover;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import com.ersinsimsek.itassetmanagement.service.MaintenanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-records")
@Tag(
        name = "Service Records",
        description = "Manage maintenance workflows and device handovers"
)
public class ServiceRecordController {

    private final MaintenanceService maintenanceService;

    public ServiceRecordController(
            MaintenanceService maintenanceService
    ) {
        this.maintenanceService = maintenanceService;
    }

    @GetMapping
    @Operation(
            summary = "List all service records",
            description = "Returns service records ordered by opening date."
    )
    @ApiResponse(
            responseCode = "200",
            description = "Service records returned successfully"
    )
    public List<ServiceRecord> getAllServiceRecords() {
        return maintenanceService.getAllServiceRecords();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(
            summary = "Receive a device for maintenance",
            description = "Creates a service record, stores initial handover information and marks the device as under maintenance."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Service record created successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Device not found"
            )
    })
    public ServiceRecord receiveDevice(
            @Valid @RequestBody CreateServiceRecordRequest request
    ) {
        return maintenanceService.receiveDevice(request);
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Get a service record",
            description = "Returns a single maintenance record by id."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Service record returned successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record not found"
            )
    })
    public ServiceRecord getServiceRecord(
            @PathVariable Long id
    ) {
        return maintenanceService.getServiceRecordById(id);
    }

    @GetMapping("/device/{deviceId}")
    @Operation(
            summary = "Get device maintenance history",
            description = "Returns all service records belonging to a device."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Maintenance history returned successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Device not found"
            )
    })
    public List<ServiceRecord> getDeviceHistory(
            @PathVariable Long deviceId
    ) {
        return maintenanceService.getDeviceHistory(deviceId);
    }

    @GetMapping("/{id}/handover")
    @Operation(
            summary = "Get handover information",
            description = "Returns the intake and return information for a service record."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Handover information returned successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Handover information not found"
            )
    })
    public Handover getHandover(
            @PathVariable Long id
    ) {
        return maintenanceService.getHandover(id);
    }

    @PutMapping("/{id}")
    @Operation(
            summary = "Update maintenance progress",
            description = "Updates diagnosis, action taken, technician, status and notes. Returned records cannot be updated."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Service record updated successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Maintenance workflow rule violated"
            )
    })
    public ServiceRecord updateServiceRecord(
            @PathVariable Long id,
            @Valid @RequestBody UpdateServiceRecordRequest request
    ) {
        return maintenanceService.updateServiceRecord(id, request);
    }

    @PostMapping("/{id}/return")
    @Operation(
            summary = "Return a repaired device",
            description = "Returns a completed device to its owner and marks the service record as returned."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Device returned successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Only completed records can be returned"
            )
    })
    public Handover returnDevice(
            @PathVariable Long id,
            @Valid @RequestBody ReturnDeviceRequest request
    ) {
        return maintenanceService.returnDevice(id, request);
    }

    @PostMapping("/{id}/reopen")
    @Operation(
            summary = "Reopen a returned record",
            description = "Reopens an incorrectly returned record with a mandatory correction reason."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Service record reopened successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Only returned records can be reopened"
            )
    })
    public ServiceRecord reopenServiceRecord(
            @PathVariable Long id,
            @Valid @RequestBody ReopenServiceRecordRequest request
    ) {
        return maintenanceService.reopenServiceRecord(id, request);
    }
}