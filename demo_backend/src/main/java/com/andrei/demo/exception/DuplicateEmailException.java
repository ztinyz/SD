package com.andrei.demo.exception;

import org.springframework.http.HttpStatus;

public class DuplicateEmailException extends DomainException {

    public DuplicateEmailException(String email) {
        super(
                HttpStatus.CONFLICT,
                "DUPLICATE_EMAIL",
                "A person with email '" + email + "' already exists"
        );
    }
}
