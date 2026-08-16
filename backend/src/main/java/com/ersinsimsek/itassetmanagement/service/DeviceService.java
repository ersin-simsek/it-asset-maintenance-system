package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.entity.Device;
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
                .orElseThrow(() -> new RuntimeException(
                        "Device not found with id: " + id
                ));
    }

    public Device createDevice(Device device) {
        return deviceRepository.save(device);
    }
    public Device updateDevice(Long id, Device updatedDevice) {
        Device existingDevice = getDeviceById(id);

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
    }}