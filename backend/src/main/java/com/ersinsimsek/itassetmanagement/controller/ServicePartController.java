package com.ersinsimsek.itassetmanagement.controller;

import com.ersinsimsek.itassetmanagement.dto.ServicePartRequest;
import com.ersinsimsek.itassetmanagement.entity.ServicePart;
import com.ersinsimsek.itassetmanagement.service.ServicePartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-records/{serviceRecordId}/parts")
public class ServicePartController {

    private final ServicePartService servicePartService;

    public ServicePartController(
            ServicePartService servicePartService
    ) {
        this.servicePartService = servicePartService;
    }

    @GetMapping
    public List<ServicePart> getParts(
            @PathVariable Long serviceRecordId
    ) {
        return servicePartService.getParts(serviceRecordId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServicePart addPart(
            @PathVariable Long serviceRecordId,
            @Valid @RequestBody ServicePartRequest request
    ) {
        return servicePartService.addPart(
                serviceRecordId,
                request
        );
    }

    @PutMapping("/{servicePartId}")
    public ServicePart updatePart(
            @PathVariable Long serviceRecordId,
            @PathVariable Long servicePartId,
            @Valid @RequestBody ServicePartRequest request
    ) {
        return servicePartService.updatePart(
                serviceRecordId,
                servicePartId,
                request
        );
    }

    @DeleteMapping("/{servicePartId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePart(
            @PathVariable Long serviceRecordId,
            @PathVariable Long servicePartId
    ) {
        servicePartService.deletePart(
                serviceRecordId,
                servicePartId
        );
    }
}