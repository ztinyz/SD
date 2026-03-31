package com.andrei.demo.exception;

import org.springframework.http.HttpStatus;

/**
 * N:M or role rule violated (e.g. manager linked to machinery, worker to meetings, type change with active links).
 */
public class InvalidRelationshipException extends DomainException {

    public InvalidRelationshipException(String message) {
        super(HttpStatus.BAD_REQUEST, "INVALID_RELATIONSHIP", message);
    }
}
