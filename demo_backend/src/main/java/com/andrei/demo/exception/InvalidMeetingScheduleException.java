package com.andrei.demo.exception;

import org.springframework.http.HttpStatus;

public class InvalidMeetingScheduleException extends DomainException {

    public InvalidMeetingScheduleException(String message) {
        super(HttpStatus.BAD_REQUEST, "INVALID_MEETING_SCHEDULE", message);
    }
}
