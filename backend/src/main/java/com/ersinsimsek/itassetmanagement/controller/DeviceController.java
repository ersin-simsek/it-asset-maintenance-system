package com.ersinsimsek.itassetmanagement.controller;

import com.ersinsimsek.itassetmanagement.entity.Device;
import com.ersinsimsek.itassetmanagement.service.DeviceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/devices")
@Tag(
        name = "Devices",
        description = "Manage registered IT assets"
)
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @GetMapping
    @Operation(
            summary = "List all devices",
            description = "Returns every registered IT asset."
    )
    @ApiResponse(
            responseCode = "200",
            description = "Devices returned successfully"
    )
    public List<Device> getAllDevices() {
        return deviceService.getAllDevices();
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Get a device",
            description = "Returns a single device by its database id."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Device returned successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Device not found"
            )
    })
    public Device getDeviceById(@PathVariable Long id) {
        return deviceService.getDeviceById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(
            summary = "Create a device",
            description = "Registers a new IT asset. Inventory and serial numbers must be unique."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Device created successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Inventory or serial number already exists"
            )
    })
    public Device createDevice(
            @Valid @RequestBody Device device
    ) {
        return deviceService.createDevice(device);
    }

    @PutMapping("/{id}")
    @Operation(
            summary = "Update a device",
            description = "Updates the editable information of an existing device."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Device updated successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Device not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Inventory or serial number already exists"
            )
    })
    public Device updateDevice(
            @PathVariable Long id,
            @Valid @RequestBody Device device
    ) {
        return deviceService.updateDevice(id, device);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(
            summary = "Delete a device",
            description = "Deletes a device only when it has no maintenance history."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Device deleted successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Device not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Device has maintenance history and cannot be deleted"
            )
    })
    public void deleteDevice(@PathVariable Long id) {
        deviceService.deleteDevice(id);
    }
}