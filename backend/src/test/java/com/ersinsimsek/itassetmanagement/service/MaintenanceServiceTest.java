package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.dto.ReopenServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.dto.ReturnDeviceRequest;
import com.ersinsimsek.itassetmanagement.dto.UpdateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.Device;
import com.ersinsimsek.itassetmanagement.entity.DeviceStatus;
import com.ersinsimsek.itassetmanagement.entity.Handover;
import com.ersinsimsek.itassetmanagement.entity.MaintenanceStatus;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import com.ersinsimsek.itassetmanagement.exception.InvalidMaintenanceOperationException;
import com.ersinsimsek.itassetmanagement.repository.DeviceRepository;
import com.ersinsimsek.itassetmanagement.repository.HandoverRepository;
import com.ersinsimsek.itassetmanagement.repository.ServiceRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.ersinsimsek.itassetmanagement.dto.CreateServiceRecordRequest;
import com.ersinsimsek.itassetmanagement.entity.MaintenancePriority;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaintenanceServiceTest {

    @Mock
    private DeviceRepository deviceRepository;

    @Mock
    private ServiceRecordRepository serviceRecordRepository;

    @Mock
    private HandoverRepository handoverRepository;

    private MaintenanceService maintenanceService;

    @BeforeEach
    void setUp() {
        maintenanceService = new MaintenanceService(
                deviceRepository,
                serviceRecordRepository,
                handoverRepository
        );
    }

    @Test
    void shouldCompleteServiceRecordAndMarkDeviceAsRepaired() {
        Device device = createDevice(
                DeviceStatus.UNDER_MAINTENANCE
        );

        ServiceRecord serviceRecord = createServiceRecord(
                device,
                MaintenanceStatus.IN_PROGRESS
        );

        UpdateServiceRecordRequest request =
                new UpdateServiceRecordRequest(
                        "Failed power supply",
                        "Power supply replaced",
                        "Ersin Simsek",
                        MaintenanceStatus.COMPLETED,
                        "Repair completed successfully"
                );

        when(serviceRecordRepository.findById(1L))
                .thenReturn(Optional.of(serviceRecord));

        when(serviceRecordRepository.save(any(ServiceRecord.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        ServiceRecord result =
                maintenanceService.updateServiceRecord(
                        1L,
                        request
                );

        assertEquals(
                MaintenanceStatus.COMPLETED,
                result.getStatus()
        );

        assertEquals(
                DeviceStatus.REPAIRED,
                device.getStatus()
        );

        assertNotNull(result.getCompletedAt());

        verify(serviceRecordRepository)
                .save(serviceRecord);
    }

    @Test
    void shouldRejectCompletionWithoutDiagnosis() {
        Device device = createDevice(
                DeviceStatus.UNDER_MAINTENANCE
        );

        ServiceRecord serviceRecord = createServiceRecord(
                device,
                MaintenanceStatus.IN_PROGRESS
        );

        UpdateServiceRecordRequest request =
                new UpdateServiceRecordRequest(
                        "   ",
                        "Power supply replaced",
                        "Ersin Simsek",
                        MaintenanceStatus.COMPLETED,
                        null
                );

        when(serviceRecordRepository.findById(1L))
                .thenReturn(Optional.of(serviceRecord));

        InvalidMaintenanceOperationException exception =
                assertThrows(
                        InvalidMaintenanceOperationException.class,
                        () ->
                                maintenanceService
                                        .updateServiceRecord(
                                                1L,
                                                request
                                        )
                );

        assertEquals(
                "Diagnosis is required to complete a repair",
                exception.getMessage()
        );

        verify(serviceRecordRepository, never())
                .save(any(ServiceRecord.class));
    }

    @Test
    void shouldRejectUpdatingReturnedServiceRecord() {
        Device device = createDevice(DeviceStatus.ACTIVE);

        ServiceRecord serviceRecord = createServiceRecord(
                device,
                MaintenanceStatus.RETURNED
        );

        UpdateServiceRecordRequest request =
                new UpdateServiceRecordRequest(
                        "Diagnosis",
                        "Action taken",
                        "Ersin Simsek",
                        MaintenanceStatus.RETURNED,
                        null
                );

        when(serviceRecordRepository.findById(1L))
                .thenReturn(Optional.of(serviceRecord));

        InvalidMaintenanceOperationException exception =
                assertThrows(
                        InvalidMaintenanceOperationException.class,
                        () ->
                                maintenanceService
                                        .updateServiceRecord(
                                                1L,
                                                request
                                        )
                );

        assertEquals(
                "Returned service record cannot be updated",
                exception.getMessage()
        );

        verify(serviceRecordRepository, never())
                .save(any(ServiceRecord.class));
    }

    @Test
    void shouldReturnCompletedDevice() {
        Device device = createDevice(DeviceStatus.REPAIRED);

        ServiceRecord serviceRecord = createServiceRecord(
                device,
                MaintenanceStatus.COMPLETED
        );

        Handover handover = new Handover();

        ReturnDeviceRequest request =
                new ReturnDeviceRequest(
                        "Ayse Demir",
                        "Device returned in working condition"
                );

        when(serviceRecordRepository.findById(1L))
                .thenReturn(Optional.of(serviceRecord));

        when(handoverRepository.findByServiceRecordId(1L))
                .thenReturn(Optional.of(handover));

        when(handoverRepository.save(any(Handover.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        maintenanceService.returnDevice(1L, request);

        assertEquals(
                MaintenanceStatus.RETURNED,
                serviceRecord.getStatus()
        );

        assertEquals(
                DeviceStatus.ACTIVE,
                device.getStatus()
        );

        verify(serviceRecordRepository)
                .save(serviceRecord);

        verify(handoverRepository)
                .save(handover);
    }

    @Test
    void shouldReopenReturnedServiceRecord() {
        Device device = createDevice(DeviceStatus.ACTIVE);

        ServiceRecord serviceRecord = createServiceRecord(
                device,
                MaintenanceStatus.RETURNED
        );

        serviceRecord.setNotes("Original note");

        Handover handover = new Handover();

        ReopenServiceRecordRequest request =
                new ReopenServiceRecordRequest(
                        "Incorrect return information"
                );

        when(serviceRecordRepository.findById(1L))
                .thenReturn(Optional.of(serviceRecord));

        when(handoverRepository.findByServiceRecordId(1L))
                .thenReturn(Optional.of(handover));

        when(serviceRecordRepository.save(any(ServiceRecord.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        ServiceRecord result =
                maintenanceService.reopenServiceRecord(
                        1L,
                        request
                );

        assertEquals(
                MaintenanceStatus.COMPLETED,
                result.getStatus()
        );

        assertEquals(
                DeviceStatus.REPAIRED,
                device.getStatus()
        );

        assertTrue(
                result.getNotes().contains(
                        "Incorrect return information"
                )
        );

        verify(handoverRepository).save(handover);
        verify(serviceRecordRepository).save(serviceRecord);
    }
    @Test
    void shouldRejectReceivingDeviceWithOpenServiceRecord() {
        Device device = createDevice(
                DeviceStatus.UNDER_MAINTENANCE
        );

        CreateServiceRecordRequest request =
                new CreateServiceRecordRequest(
                        1L,
                        "Device does not start",
                        MaintenancePriority.HIGH,
                        "Ersin Simsek",
                        null,
                        "Ayse",
                        "Demir",
                        "05551234567",
                        "IT Department",
                        null
                );

        when(deviceRepository.findById(1L))
                .thenReturn(Optional.of(device));

        when(
                serviceRecordRepository
                        .existsByDeviceIdAndStatusNot(
                                1L,
                                MaintenanceStatus.RETURNED
                        )
        ).thenReturn(true);

        InvalidMaintenanceOperationException exception =
                assertThrows(
                        InvalidMaintenanceOperationException.class,
                        () ->
                                maintenanceService.receiveDevice(
                                        request
                                )
                );

        assertEquals(
                "Device already has an open service record",
                exception.getMessage()
        );

        verify(serviceRecordRepository, never())
                .save(any(ServiceRecord.class));

        verify(handoverRepository, never())
                .save(any(Handover.class));
    }

    @Test
    void cannotReopenWhileAnotherRecordIsOpen() {
        Device device = mock(Device.class);
        when(device.getId()).thenReturn(7L);
        ServiceRecord record = createServiceRecord(device, MaintenanceStatus.RETURNED);
        when(serviceRecordRepository.findById(1L)).thenReturn(Optional.of(record));
        when(handoverRepository.findByServiceRecordId(1L)).thenReturn(Optional.of(new Handover()));
        when(serviceRecordRepository.existsByDeviceIdAndStatusNot(7L, MaintenanceStatus.RETURNED))
                .thenReturn(true);

        assertThrows(InvalidMaintenanceOperationException.class, () ->
                maintenanceService.reopenServiceRecord(1L, new ReopenServiceRecordRequest("Wrong return")));
        assertEquals(MaintenanceStatus.RETURNED, record.getStatus());
        verify(handoverRepository, never()).save(any(Handover.class));
    }

    private Device createDevice(DeviceStatus status) {
        Device device = new Device();
        device.setStatus(status);

        return device;
    }

    private ServiceRecord createServiceRecord(
            Device device,
            MaintenanceStatus status
    ) {
        ServiceRecord serviceRecord = new ServiceRecord();
        serviceRecord.setDevice(device);
        serviceRecord.setStatus(status);

        return serviceRecord;
    }
}