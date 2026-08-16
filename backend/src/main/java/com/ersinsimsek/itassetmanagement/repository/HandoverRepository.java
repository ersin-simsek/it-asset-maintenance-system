package com.ersinsimsek.itassetmanagement.repository;

import com.ersinsimsek.itassetmanagement.entity.Handover;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HandoverRepository
        extends JpaRepository<Handover, Long> {

    Optional<Handover> findByServiceRecordId(Long serviceRecordId);
}