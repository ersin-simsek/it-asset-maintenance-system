package com.ersinsimsek.itassetmanagement.service;

import com.ersinsimsek.itassetmanagement.dto.ServicePartRequest;
import com.ersinsimsek.itassetmanagement.entity.MaintenanceStatus;
import com.ersinsimsek.itassetmanagement.entity.ServicePart;
import com.ersinsimsek.itassetmanagement.entity.ServiceRecord;
import com.ersinsimsek.itassetmanagement.exception.InvalidMaintenanceOperationException;
import com.ersinsimsek.itassetmanagement.repository.ServicePartRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ServicePartServiceTest {

    @Mock
    private ServicePartRepository servicePartRepository;

    @Mock
    private MaintenanceService maintenanceService;

    private ServicePartService servicePartService;

    @BeforeEach
    void setUp() {
        servicePartService = new ServicePartService(
                servicePartRepository,
                maintenanceService
        );
    }

    @Test
    void shouldAddPartAndCalculateTotalCost() {
        ServiceRecord serviceRecord = createServiceRecord(
                MaintenanceStatus.IN_PROGRESS
        );

        ServicePartRequest request = new ServicePartRequest(
                "Power Supply Unit",
                2,
                new BigDecimal("1250.00"),
                "Replacement power supplies"
        );

        when(maintenanceService.getServiceRecordById(1L))
                .thenReturn(serviceRecord);

        when(servicePartRepository.save(any(ServicePart.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        ServicePart result = servicePartService.addPart(
                1L,
                request
        );

        assertEquals(
                "Power Supply Unit",
                result.getPartName()
        );

        assertEquals(2, result.getQuantity());

        assertEquals(
                0,
                new BigDecimal("1250.00")
                        .compareTo(result.getUnitCost())
        );

        assertEquals(
                0,
                new BigDecimal("2500.00")
                        .compareTo(result.getTotalCost())
        );

        assertSame(
                serviceRecord,
                result.getServiceRecord()
        );

        verify(servicePartRepository).save(result);
    }

    @Test
    void shouldRejectAddingPartToReturnedRecord() {
        ServiceRecord serviceRecord = createServiceRecord(
                MaintenanceStatus.RETURNED
        );

        ServicePartRequest request = new ServicePartRequest(
                "Power Supply Unit",
                1,
                new BigDecimal("1250.00"),
                null
        );

        when(maintenanceService.getServiceRecordById(1L))
                .thenReturn(serviceRecord);

        InvalidMaintenanceOperationException exception =
                assertThrows(
                        InvalidMaintenanceOperationException.class,
                        () ->
                                servicePartService.addPart(
                                        1L,
                                        request
                                )
                );

        assertEquals(
                "Parts of a returned service record cannot be modified",
                exception.getMessage()
        );

        verify(servicePartRepository, never())
                .save(any(ServicePart.class));
    }

    @Test
    void shouldUpdateExistingPart() {
        ServiceRecord serviceRecord = createServiceRecord(
                MaintenanceStatus.IN_PROGRESS
        );

        ServicePart existingPart = new ServicePart();
        existingPart.setPartName("Old Part");
        existingPart.setQuantity(1);
        existingPart.setUnitCost(
                new BigDecimal("100.00")
        );

        ServicePartRequest request = new ServicePartRequest(
                "Updated Part",
                3,
                new BigDecimal("200.00"),
                "Updated description"
        );

        when(maintenanceService.getServiceRecordById(1L))
                .thenReturn(serviceRecord);

        when(
                servicePartRepository
                        .findByIdAndServiceRecordId(2L, 1L)
        ).thenReturn(Optional.of(existingPart));

        when(servicePartRepository.save(any(ServicePart.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        ServicePart result = servicePartService.updatePart(
                1L,
                2L,
                request
        );

        assertEquals("Updated Part", result.getPartName());
        assertEquals(3, result.getQuantity());

        assertEquals(
                0,
                new BigDecimal("600.00")
                        .compareTo(result.getTotalCost())
        );

        assertEquals(
                "Updated description",
                result.getDescription()
        );

        verify(servicePartRepository).save(existingPart);
    }

    @Test
    void shouldDeleteExistingPart() {
        ServiceRecord serviceRecord = createServiceRecord(
                MaintenanceStatus.IN_PROGRESS
        );

        ServicePart servicePart = new ServicePart();

        when(maintenanceService.getServiceRecordById(1L))
                .thenReturn(serviceRecord);

        when(
                servicePartRepository
                        .findByIdAndServiceRecordId(2L, 1L)
        ).thenReturn(Optional.of(servicePart));

        servicePartService.deletePart(1L, 2L);

        verify(servicePartRepository).delete(servicePart);
    }

    @Test
    void shouldRejectDeletingPartFromReturnedRecord() {
        ServiceRecord serviceRecord = createServiceRecord(
                MaintenanceStatus.RETURNED
        );

        when(maintenanceService.getServiceRecordById(1L))
                .thenReturn(serviceRecord);

        InvalidMaintenanceOperationException exception =
                assertThrows(
                        InvalidMaintenanceOperationException.class,
                        () ->
                                servicePartService.deletePart(
                                        1L,
                                        2L
                                )
                );

        assertEquals(
                "Parts of a returned service record cannot be modified",
                exception.getMessage()
        );

        verify(servicePartRepository, never())
                .delete(any(ServicePart.class));
    }

    private ServiceRecord createServiceRecord(
            MaintenanceStatus status
    ) {
        ServiceRecord serviceRecord = new ServiceRecord();
        serviceRecord.setStatus(status);

        return serviceRecord;
    }
}
