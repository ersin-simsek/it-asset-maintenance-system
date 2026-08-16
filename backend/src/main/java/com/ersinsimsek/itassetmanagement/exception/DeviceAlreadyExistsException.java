package com.ersinsimsek.itassetmanagement.exception;

public class DeviceAlreadyExistsException extends RuntimeException {

    public DeviceAlreadyExistsException(String field, String value) {
        super("Device already exists with " + field + ": " + value);
    }
}
