package com.ersinsimsek.itassetmanagement.repository;

import com.ersinsimsek.itassetmanagement.entity.ServicePart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServicePartRepository
        extends JpaRepository<ServicePart, Long> {

    List<ServicePart> findByServiceRecordIdOrderByCreatedAtAsc(
            Long serviceRecordId
    );

    Optional<ServicePart> findByIdAndServiceRecordId(
            Long id,
            Long serviceRecordId
    );
}
