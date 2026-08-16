package com.ersinsimsek.itassetmanagement.repository;

import com.ersinsimsek.itassetmanagement.entity.Device;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DeviceRepository extends JpaRepository<Device, Long> {

    Optional<Device> findByInventoryNumber(String inventoryNumber);

    Optional<Device> findBySerialNumber(String serialNumber);

    boolean existsByInventoryNumber(String inventoryNumber);

    boolean existsBySerialNumber(String serialNumber);
}
