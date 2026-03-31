package com.andrei.demo.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Base for application-specific errors mapped to HTTP responses by {@link com.andrei.demo.config.GlobalExceptionHandler}.
 */
@Getter
public abstract class DomainException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    protected DomainException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }
}
