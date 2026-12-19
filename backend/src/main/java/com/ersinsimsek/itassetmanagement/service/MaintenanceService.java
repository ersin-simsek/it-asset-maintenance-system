package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.dto.CreateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReopenServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReturnDeviceRequest;
import com.ersinsimsek.itassetmanagement.dto.UpdateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.Device;
import com.ersinsimsek.itassetmanagement.entity.DeviceStatus;
import com.ersinsimsek.itassetmanagement.entity.Handover;
import com.ersinsimsek.itassetmanagement.entity.MaintenanceStatus;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import com.ersinsimsek.itassetmanagement.exception.DeviceNotFoundException;
import com.ersinsimsek.itassetmanagement.exception.InvalidMaintenanceOperationException;
import com.ersinsimsek.itassetmanagement.exception.ServiceRecordNotFoundException;
import com.ersinsimsek.itassetmanagement.repository.DeviceRepository;
import com.ersinsimsek.itassetmanagement.repository.HandoverRepository;
import com.ersinsimsek.itassetmanagement.repository.ServiceRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MaintenanceService {

    private final DeviceRepository deviceRepository;
    private final ServiceRecordRepository serviceRecordRepository;
    private final HandoverRepository handoverRepository;

    public MaintenanceService(
            DeviceRepository deviceRepository,
            ServiceRecordRepository serviceRecordRepository,
            HandoverRepository handoverRepository
    ) {
        this.deviceRepository = deviceRepository;
        this.serviceRecordRepository = serviceRecordRepository;
        this.handoverRepository = handoverRepository;
    }

    @Transactional
    public ServiceRecord receiveDevice(
            CreateServiceRecordRequest request
    ) {
        Device device = deviceRepository
                .findById(request.deviceId())
                .orElseThrow(() ->
                        new DeviceNotFoundException(request.deviceId())
                );

        boolean hasOpenServiceRecord =
                serviceRecordRepository
                        .existsByDeviceIdAndStatusNot(
                                request.deviceId(),
                                MaintenanceStatus.RETURNED
                        );

        if (hasOpenServiceRecord) {
            throw new InvalidMaintenanceOperationException(
                    "Device already has an open service record"
            );
        }

        device.setStatus(DeviceStatus.UNDER_MAINTENANCE);

        ServiceRecord serviceRecord = new ServiceRecord();
        serviceRecord.setDevice(device);
        serviceRecord.setReportedProblem(request.reportedProblem());
        serviceRecord.setPriority(request.priority());
        serviceRecord.setTechnicianName(request.technicianName());
        serviceRecord.setNotes(request.serviceNotes());
        serviceRecord.setStatus(MaintenanceStatus.RECEIVED);

        ServiceRecord savedServiceRecord =
                serviceRecordRepository.save(serviceRecord);

        Handover handover = new Handover();
        handover.setServiceRecord(savedServiceRecord);
        handover.setDeliveredByFirstName(
                request.deliveredByFirstName()
        );
        handover.setDeliveredByLastName(
                request.deliveredByLastName()
        );
        handover.setPhoneNumber(request.phoneNumber());
        handover.setDepartment(request.department());
        handover.setNotes(request.handoverNotes());

        handoverRepository.save(handover);

        return savedServiceRecord;
    }

    public List<ServiceRecord> getAllServiceRecords() {
        return serviceRecordRepository.findAllByOrderByOpenedAtDesc();
    }

    public ServiceRecord getServiceRecordById(Long id) {
        return serviceRecordRepository.findById(id)
                .orElseThrow(() ->
                        new ServiceRecordNotFoundException(id)
                );
    }

    public List<ServiceRecord> getDeviceHistory(Long deviceId) {
        if (!deviceRepository.existsById(deviceId)) {
            throw new DeviceNotFoundException(deviceId);
        }

        return serviceRecordRepository
                .findByDeviceIdOrderByOpenedAtDesc(deviceId);
    }

    public Handover getHandover(Long serviceRecordId) {
        getServiceRecordById(serviceRecordId);

        return handoverRepository
                .findByServiceRecordId(serviceRecordId)
                .orElseThrow(() ->
                        new InvalidMaintenanceOperationException(
                                "Handover record not found for service: "
                                        + serviceRecordId
                        )
                );
    }

    @Transactional
    public ServiceRecord updateServiceRecord(
            Long id,
            UpdateServiceRecordRequest request
    ) {
        ServiceRecord serviceRecord = getServiceRecordById(id);

        if (serviceRecord.getStatus() == MaintenanceStatus.RETURNED) {
            throw new InvalidMaintenanceOperationException(
                    "Returned service record cannot be updated"
            );
        }

        if (request.status() == MaintenanceStatus.RETURNED) {
            throw new InvalidMaintenanceOperationException(
                    "Use the return endpoint to return a device"
            );
        }

        if (serviceRecord.getStatus() == MaintenanceStatus.COMPLETED
                && request.status() != MaintenanceStatus.COMPLETED) {
            throw new InvalidMaintenanceOperationException(
                    "Completed service record cannot be moved backwards"
            );
        }

        serviceRecord.setDiagnosis(request.diagnosis());
        serviceRecord.setActionTaken(request.actionTaken());
        serviceRecord.setTechnicianName(request.technicianName());
        serviceRecord.setStatus(request.status());
        serviceRecord.setNotes(request.notes());

        if (request.status() == MaintenanceStatus.COMPLETED) {
            validateCompletion(serviceRecord);

            if (serviceRecord.getCompletedAt() == null) {
                serviceRecord.setCompletedAt(LocalDateTime.now());
            }

            serviceRecord.getDevice().setStatus(DeviceStatus.REPAIRED);
        } else {
            serviceRecord.getDevice()
                    .setStatus(DeviceStatus.UNDER_MAINTENANCE);
        }

        return serviceRecordRepository.save(serviceRecord);
    }

    @Transactional
    public Handover returnDevice(
            Long serviceRecordId,
            ReturnDeviceRequest request
    ) {
        ServiceRecord serviceRecord =
                getServiceRecordById(serviceRecordId);

        if (serviceRecord.getStatus() != MaintenanceStatus.COMPLETED) {
            throw new InvalidMaintenanceOperationException(
                    "Only completed service records can be returned"
            );
        }

        Handover handover = getHandover(serviceRecordId);

        handover.setReturnedTo(request.returnedTo());
        handover.setReturnNotes(request.returnNotes());
        handover.setReturnDate(LocalDateTime.now());

        serviceRecord.setStatus(MaintenanceStatus.RETURNED);
        serviceRecord.getDevice().setStatus(DeviceStatus.ACTIVE);

        serviceRecordRepository.save(serviceRecord);

        return handoverRepository.save(handover);
    }

    @Transactional
    public ServiceRecord reopenServiceRecord(
            Long serviceRecordId,
            ReopenServiceRecordRequest request
    ) {
        ServiceRecord serviceRecord =
                getServiceRecordById(serviceRecordId);

        if (serviceRecord.getStatus() != MaintenanceStatus.RETURNED) {
            throw new InvalidMaintenanceOperationException(
                    "Only returned service records can be reopened"
            );
        }

        Handover handover = getHandover(serviceRecordId);

        if (serviceRecordRepository.existsByDeviceIdAndStatusNot(
                serviceRecord.getDevice().getId(), MaintenanceStatus.RETURNED)) {
            throw new InvalidMaintenanceOperationException(
                    "Device already has an open service record"
            );
        }

        String reopenEntry =
                "[REOPENED " + LocalDateTime.now() + "] "
                        + request.reason().trim();

        String currentNotes = serviceRecord.getNotes();

        if (currentNotes == null || currentNotes.isBlank()) {
            serviceRecord.setNotes(reopenEntry);
        } else {
            serviceRecord.setNotes(
                    currentNotes + System.lineSeparator() + reopenEntry
            );
        }

        handover.setReturnedTo(null);
        handover.setReturnDate(null);
        handover.setReturnNotes(null);

        serviceRecord.setStatus(MaintenanceStatus.COMPLETED);
        serviceRecord.getDevice().setStatus(DeviceStatus.REPAIRED);

        handoverRepository.save(handover);

        return serviceRecordRepository.save(serviceRecord);
    }

    private void validateCompletion(ServiceRecord serviceRecord) {
        if (serviceRecord.getDiagnosis() == null
                || serviceRecord.getDiagnosis().isBlank()) {
            throw new InvalidMaintenanceOperationException(
                    "Diagnosis is required to complete a repair"
            );
        }

        if (serviceRecord.getActionTaken() == null
                || serviceRecord.getActionTaken().isBlank()) {
            throw new InvalidMaintenanceOperationException(
                    "Action taken is required to complete a repair"
            );
        }
    }
}