package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.dto.CreateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.*;
import com.ersinsimsek.itassetmanagement.exception.DeviceNotFoundException;
import com.ersinsimsek.itassetmanagement.repository.DeviceRepository;
import com.ersinsimsek.itassetmanagement.repository.HandoverRepository;
import com.ersinsimsek.itassetmanagement.repository.ServiceRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

        device.setStatus(DeviceStatus.UNDER_MAINTENANCE);
        deviceRepository.save(device);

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

    public List<ServiceRecord> getDeviceHistory(Long deviceId) {
        if (!deviceRepository.existsById(deviceId)) {
            throw new DeviceNotFoundException(deviceId);
        }

        return serviceRecordRepository
                .findByDeviceIdOrderByOpenedAtDesc(deviceId);
    }
}