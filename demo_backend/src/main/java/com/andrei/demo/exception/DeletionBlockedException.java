package com.andrei.demo.exception;

import org.springframework.http.HttpStatus;

/**
 * Thrown when a resource cannot be deleted because it is still linked to other entities.
 */
public class DeletionBlockedException extends DomainException {

    public DeletionBlockedException(String code, String message) {
        super(HttpStatus.CONFLICT, code, message);
    }
}
