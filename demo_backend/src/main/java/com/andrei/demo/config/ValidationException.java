package com.andrei.demo.config;

/** @deprecated Prefer a {@link com.andrei.demo.exception.DomainException} subclass. */
@Deprecated
public class ValidationException extends Exception {
    public ValidationException(String message) {
        super(message);
    }
}
