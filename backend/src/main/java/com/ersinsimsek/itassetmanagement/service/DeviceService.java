package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.entity.Device;
import com.ersinsimsek.itassetmanagement.exception.DeviceAlreadyExistsException;
import com.ersinsimsek.itassetmanagement.exception.DeviceNotFoundException;
import com.ersinsimsek.itassetmanagement.repository.DeviceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    public List<Device> getAllDevices() {
        return deviceRepository.findAll();
    }

    public Device getDeviceById(Long id) {
        return deviceRepository.findById(id)
                .orElseThrow(() -> new DeviceNotFoundException(id));
    }

    public Device createDevice(Device device) {
        normalizeSerialNumber(device);
        validateUniqueFields(device, null);

        return deviceRepository.save(device);
    }

    public Device updateDevice(Long id, Device updatedDevice) {
        Device existingDevice = getDeviceById(id);

        normalizeSerialNumber(updatedDevice);
        validateUniqueFields(updatedDevice, id);

        existingDevice.setInventoryNumber(updatedDevice.getInventoryNumber());
        existingDevice.setSerialNumber(updatedDevice.getSerialNumber());
        existingDevice.setType(updatedDevice.getType());
        existingDevice.setStatus(updatedDevice.getStatus());
        existingDevice.setBrand(updatedDevice.getBrand());
        existingDevice.setModel(updatedDevice.getModel());
        existingDevice.setDepartment(updatedDevice.getDepartment());
        existingDevice.setLocation(updatedDevice.getLocation());
        existingDevice.setResponsiblePerson(updatedDevice.getResponsiblePerson());
        existingDevice.setPurchaseDate(updatedDevice.getPurchaseDate());
        existingDevice.setNotes(updatedDevice.getNotes());

        return deviceRepository.save(existingDevice);
    }

    public void deleteDevice(Long id) {
        Device existingDevice = getDeviceById(id);
        deviceRepository.delete(existingDevice);
    }

    private void normalizeSerialNumber(Device device) {
        if (device.getSerialNumber() != null
                && device.getSerialNumber().isBlank()) {
            device.setSerialNumber(null);
        }
    }

    private void validateUniqueFields(Device device, Long currentDeviceId) {
        deviceRepository
                .findByInventoryNumber(device.getInventoryNumber())
                .ifPresent(existingDevice -> {
                    if (currentDeviceId == null
                            || !existingDevice.getId().equals(currentDeviceId)) {
                        throw new DeviceAlreadyExistsException(
                                "inventory number",
                                device.getInventoryNumber()
                        );
                    }
                });

        if (device.getSerialNumber() != null) {
            deviceRepository
                    .findBySerialNumber(device.getSerialNumber())
                    .ifPresent(existingDevice -> {
                        if (currentDeviceId == null
                                || !existingDevice.getId().equals(currentDeviceId)) {
                            throw new DeviceAlreadyExistsException(
                                    "serial number",
                                    device.getSerialNumber()
                            );
                        }
                    });
        }
    }
}