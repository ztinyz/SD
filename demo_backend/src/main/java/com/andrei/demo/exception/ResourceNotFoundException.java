package com.andrei.demo.exception;

import org.springframework.http.HttpStatus;

import java.util.UUID;

public class ResourceNotFoundException extends DomainException {

    public ResourceNotFoundException(String resourceType, UUID id) {
        super(
                HttpStatus.NOT_FOUND,
                "NOT_FOUND",
                resourceType + " with id " + id + " was not found"
        );
    }

    public ResourceNotFoundException(String resourceType, String identifier) {
        super(
                HttpStatus.NOT_FOUND,
                "NOT_FOUND",
                resourceType + " with identifier '" + identifier + "' was not found"
        );
    }
}
