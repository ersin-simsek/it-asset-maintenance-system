package com.ersinsimsek.itassetmanagement.controller;

import com.ersinsimsek.itassetmanagement.dto.ServicePartRequest;
import com.ersinsimsek.itassetmanagement.entity.ServicePart;
import com.ersinsimsek.itassetmanagement.service.ServicePartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-records/{serviceRecordId}/parts")
@Tag(
        name = "Service Parts",
        description = "Manage parts and materials used during maintenance"
)
public class ServicePartController {

    private final ServicePartService servicePartService;

    public ServicePartController(
            ServicePartService servicePartService
    ) {
        this.servicePartService = servicePartService;
    }

    @GetMapping
    @Operation(
            summary = "List service parts",
            description = "Returns every part recorded for a service record."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Parts returned successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record not found"
            )
    })
    public List<ServicePart> getParts(
            @PathVariable Long serviceRecordId
    ) {
        return servicePartService.getParts(serviceRecordId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(
            summary = "Add a service part",
            description = "Adds a part or material and calculates its total cost."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Part created successfully"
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
                    description = "Returned service record cannot be modified"
            )
    })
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
    @Operation(
            summary = "Update a service part",
            description = "Updates a recorded part and recalculates its total cost."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Part updated successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation failed"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record or part not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Returned service record cannot be modified"
            )
    })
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
    @Operation(
            summary = "Delete a service part",
            description = "Removes a part from a service record that has not been returned."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Part deleted successfully"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Service record or part not found"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Returned service record cannot be modified"
            )
    })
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