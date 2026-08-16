package com.ersinsimsek.itassetmanagement.controller;

import com.ersinsimsek.itassetmanagement.dto.CreateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReopenServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReturnDeviceRequest;
import com.ersinsimsek.itassetmanagement.dto.UpdateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.Handover;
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

    @GetMapping
    public List<ServiceRecord> getAllServiceRecords() {
        return maintenanceService.getAllServiceRecords();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceRecord receiveDevice(
            @Valid @RequestBody CreateServiceRecordRequest request
    ) {
        return maintenanceService.receiveDevice(request);
    }

    @GetMapping("/{id}")
    public ServiceRecord getServiceRecord(@PathVariable Long id) {
        return maintenanceService.getServiceRecordById(id);
    }

    @GetMapping("/device/{deviceId}")
    public List<ServiceRecord> getDeviceHistory(
            @PathVariable Long deviceId
    ) {
        return maintenanceService.getDeviceHistory(deviceId);
    }

    @GetMapping("/{id}/handover")
    public Handover getHandover(@PathVariable Long id) {
        return maintenanceService.getHandover(id);
    }

    @PutMapping("/{id}")
    public ServiceRecord updateServiceRecord(
            @PathVariable Long id,
            @Valid @RequestBody UpdateServiceRecordRequest request
    ) {
        return maintenanceService.updateServiceRecord(id, request);
    }

    @PostMapping("/{id}/return")
    public Handover returnDevice(
            @PathVariable Long id,
            @Valid @RequestBody ReturnDeviceRequest request
    ) {
        return maintenanceService.returnDevice(id, request);
    }

    @PostMapping("/{id}/reopen")
    public ServiceRecord reopenServiceRecord(
            @PathVariable Long id,
            @Valid @RequestBody ReopenServiceRecordRequest request
    ) {
        return maintenanceService.reopenServiceRecord(id, request);
    }
}