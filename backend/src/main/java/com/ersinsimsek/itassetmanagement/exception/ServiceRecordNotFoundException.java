package com.ersinsimsek.itassetmanagement.exception;

public class ServiceRecordNotFoundException extends RuntimeException {

    public ServiceRecordNotFoundException(Long id) {
        super("Service record not found with id: " + id);
    }
}