package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.dto.ServicePartRequest;
import com.ersinsimsek.itassetmanagement.entity.MaintenanceStatus;
import com.ersinsimsek.itassetmanagement.entity.ServicePart;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import com.ersinsimsek.itassetmanagement.exception.InvalidMaintenanceOperationException;
import com.ersinsimsek.itassetmanagement.exception.ServicePartNotFoundException;
import com.ersinsimsek.itassetmanagement.repository.ServicePartRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ServicePartService {

    private final ServicePartRepository servicePartRepository;
    private final MaintenanceService maintenanceService;

    public ServicePartService(
            ServicePartRepository servicePartRepository,
            MaintenanceService maintenanceService
    ) {
        this.servicePartRepository = servicePartRepository;
        this.maintenanceService = maintenanceService;
    }

    @Transactional(readOnly = true)
    public List<ServicePart> getParts(Long serviceRecordId) {
        maintenanceService.getServiceRecordById(serviceRecordId);

        return servicePartRepository
                .findByServiceRecordIdOrderByCreatedAtAsc(
                        serviceRecordId
                );
    }

    @Transactional
    public ServicePart addPart(
            Long serviceRecordId,
            ServicePartRequest request
    ) {
        ServiceRecord serviceRecord =
                maintenanceService.getServiceRecordById(
                        serviceRecordId
                );

        validateRecordCanBeModified(serviceRecord);

        ServicePart servicePart = new ServicePart();
        servicePart.setServiceRecord(serviceRecord);

        applyRequest(servicePart, request);

        return servicePartRepository.save(servicePart);
    }

    @Transactional
    public ServicePart updatePart(
            Long serviceRecordId,
            Long servicePartId,
            ServicePartRequest request
    ) {
        ServiceRecord serviceRecord =
                maintenanceService.getServiceRecordById(
                        serviceRecordId
                );

        validateRecordCanBeModified(serviceRecord);

        ServicePart servicePart = findPart(
                serviceRecordId,
                servicePartId
        );

        applyRequest(servicePart, request);

        return servicePartRepository.save(servicePart);
    }

    @Transactional
    public void deletePart(
            Long serviceRecordId,
            Long servicePartId
    ) {
        ServiceRecord serviceRecord =
                maintenanceService.getServiceRecordById(
                        serviceRecordId
                );

        validateRecordCanBeModified(serviceRecord);

        ServicePart servicePart = findPart(
                serviceRecordId,
                servicePartId
        );

        servicePartRepository.delete(servicePart);
    }

    private ServicePart findPart(
            Long serviceRecordId,
            Long servicePartId
    ) {
        return servicePartRepository
                .findByIdAndServiceRecordId(
                        servicePartId,
                        serviceRecordId
                )
                .orElseThrow(() ->
                        new ServicePartNotFoundException(
                                serviceRecordId,
                                servicePartId
                        )
                );
    }

    private void applyRequest(
            ServicePart servicePart,
            ServicePartRequest request
    ) {
        servicePart.setPartName(request.partName().trim());
        servicePart.setQuantity(request.quantity());
        servicePart.setUnitCost(request.unitCost());

        if (request.description() == null
                || request.description().isBlank()) {
            servicePart.setDescription(null);
        } else {
            servicePart.setDescription(
                    request.description().trim()
            );
        }
    }

    private void validateRecordCanBeModified(
            ServiceRecord serviceRecord
    ) {
        if (serviceRecord.getStatus()
                == MaintenanceStatus.RETURNED) {
            throw new InvalidMaintenanceOperationException(
                    "Parts of a returned service record cannot be modified"
            );
        }
    }
}