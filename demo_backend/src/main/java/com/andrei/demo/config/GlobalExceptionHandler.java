package com.andrei.demo.config;

import com.andrei.demo.exception.DomainException;
import com.andrei.demo.exception.RelatedEntitiesMissingException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Map<String, String> handleValidationExceptions(MethodArgumentNotValidException ex) {
        BindingResult result = ex.getBindingResult();
        Map<String, String> errorMap = new HashMap<>();

        for (FieldError error : result.getFieldErrors()) {
            errorMap.put(error.getField(), error.getDefaultMessage());
        }

        log.warn("Bean validation error: {}", errorMap);
        return errorMap;
    }

    @ExceptionHandler(DomainException.class)
    public ResponseEntity<Map<String, Object>> handleDomainException(DomainException ex) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", ex.getMessage());
        body.put("code", ex.getCode());

        if (ex instanceof RelatedEntitiesMissingException rel) {
            body.put("relatedType", rel.getRelatedType());
            body.put("missingIds", rel.getMissingIds().stream().map(UUID::toString).collect(Collectors.toList()));
        }

        log.warn("Domain error [{}] {}: {}", ex.getCode(), ex.getStatus(), ex.getMessage());
        return ResponseEntity.status(ex.getStatus()).body(body);
    }

    @Deprecated
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<Map<String, String>> handleLegacyValidationException(ValidationException ex) {
        Map<String, String> body = new LinkedHashMap<>();
        body.put("error", ex.getMessage());
        body.put("code", "VALIDATION_ERROR");
        return ResponseEntity.badRequest().body(body);
    }
}
