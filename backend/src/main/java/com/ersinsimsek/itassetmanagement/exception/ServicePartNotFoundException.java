package com.ersinsimsek.itassetmanagement.exception;

public class ServicePartNotFoundException extends RuntimeException {

    public ServicePartNotFoundException(
            Long serviceRecordId,
            Long servicePartId
    ) {
        super(
                "Service part with id "
                        + servicePartId
                        + " was not found for service record "
                        + serviceRecordId
        );
    }
}
