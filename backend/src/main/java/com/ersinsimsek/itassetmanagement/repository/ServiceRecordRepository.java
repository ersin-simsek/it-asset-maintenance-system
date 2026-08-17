package com.ersinsimsek.itassetmanagement.repository;

import com.ersinsimsek.itassetmanagement.entity.MaintenanceStatus;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRecordRepository
        extends JpaRepository<ServiceRecord, Long> {

    List<ServiceRecord> findAllByOrderByOpenedAtDesc();

    List<ServiceRecord> findByDeviceIdOrderByOpenedAtDesc(
            Long deviceId
    );

    boolean existsByDeviceId(Long deviceId);

    boolean existsByDeviceIdAndStatusNot(
            Long deviceId,
            MaintenanceStatus status
    );
}