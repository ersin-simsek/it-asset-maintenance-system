package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.entity.Device;
import com.ersinsimsek.itassetmanagement.exception.DeviceAlreadyExistsException;
import com.ersinsimsek.itassetmanagement.exception.DeviceNotFoundException;
import com.ersinsimsek.itassetmanagement.exception.InvalidMaintenanceOperationException;
import com.ersinsimsek.itassetmanagement.repository.DeviceRepository;
import com.ersinsimsek.itassetmanagement.repository.ServiceRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DeviceServiceTest {

    @Mock
    private DeviceRepository deviceRepository;

    @Mock
    private ServiceRecordRepository serviceRecordRepository;

    private DeviceService deviceService;

    @BeforeEach
    void setUp() {
        deviceService = new DeviceService(
                deviceRepository,
                serviceRecordRepository
        );
    }

    @Test
    void shouldCreateDeviceWhenUniqueFieldsAreAvailable() {
        Device device = new Device();
        device.setInventoryNumber("PC-100");
        device.setSerialNumber("SN-100");

        when(
                deviceRepository.findByInventoryNumber("PC-100")
        ).thenReturn(Optional.empty());

        when(
                deviceRepository.findBySerialNumber("SN-100")
        ).thenReturn(Optional.empty());

        when(deviceRepository.save(any(Device.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        Device result = deviceService.createDevice(device);

        assertSame(device, result);

        verify(deviceRepository).save(device);
    }

    @Test
    void shouldRejectDuplicateInventoryNumber() {
        Device newDevice = new Device();
        newDevice.setInventoryNumber("PC-100");

        Device existingDevice = new Device();

        when(
                deviceRepository.findByInventoryNumber("PC-100")
        ).thenReturn(Optional.of(existingDevice));

        DeviceAlreadyExistsException exception =
                assertThrows(
                        DeviceAlreadyExistsException.class,
                        () ->
                                deviceService.createDevice(
                                        newDevice
                                )
                );

        assertEquals(
                "Device already exists with inventory number: PC-100",
                exception.getMessage()
        );

        verify(deviceRepository, never())
                .save(any(Device.class));
    }

    @Test
    void shouldNormalizeBlankSerialNumberToNull() {
        Device device = new Device();
        device.setInventoryNumber("PC-101");
        device.setSerialNumber("   ");

        when(
                deviceRepository.findByInventoryNumber("PC-101")
        ).thenReturn(Optional.empty());

        when(deviceRepository.save(any(Device.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        Device result = deviceService.createDevice(device);

        assertNull(result.getSerialNumber());

        verify(
                deviceRepository,
                never()
        ).findBySerialNumber(anyString());
    }

    @Test
    void shouldRejectDeletingDeviceWithMaintenanceHistory() {
        Device device = new Device();

        when(deviceRepository.findById(1L))
                .thenReturn(Optional.of(device));

        when(serviceRecordRepository.existsByDeviceId(1L))
                .thenReturn(true);

        InvalidMaintenanceOperationException exception =
                assertThrows(
                        InvalidMaintenanceOperationException.class,
                        () -> deviceService.deleteDevice(1L)
                );

        assertEquals(
                "Device cannot be deleted because it has maintenance history",
                exception.getMessage()
        );

        verify(deviceRepository, never()).delete(device);
    }

    @Test
    void shouldDeleteDeviceWithoutMaintenanceHistory() {
        Device device = new Device();

        when(deviceRepository.findById(1L))
                .thenReturn(Optional.of(device));

        when(serviceRecordRepository.existsByDeviceId(1L))
                .thenReturn(false);

        deviceService.deleteDevice(1L);

        verify(deviceRepository).delete(device);
    }

    @Test
    void shouldThrowExceptionWhenDeviceDoesNotExist() {
        when(deviceRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                DeviceNotFoundException.class,
                () -> deviceService.getDeviceById(99L)
        );

        verify(deviceRepository, never())
                .delete(any(Device.class));
    }
}
