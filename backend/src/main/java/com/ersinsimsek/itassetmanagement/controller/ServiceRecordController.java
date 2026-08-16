package com.ersinsimsek.itassetmanagement.controller;

import com.ersinsimsek.itassetmanagement.dto.CreateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import com.ersinsimsek.itassetmanagement.service.MaintenanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-records")
public class ServiceRecordController {

    private final MaintenanceService maintenanceService;

    public ServiceRecordController(
            MaintenanceService maintenanceService
    ) {
        this.maintenanceService = maintenanceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceRecord receiveDevice(
            @Valid @RequestBody CreateServiceRecordRequest request
    ) {
        return maintenanceService.receiveDevice(request);
    }

    @GetMapping("/device/{deviceId}")
    public List<ServiceRecord> getDeviceHistory(
            @PathVariable Long deviceId
    ) {
        return maintenanceService.getDeviceHistory(deviceId);
    }
}